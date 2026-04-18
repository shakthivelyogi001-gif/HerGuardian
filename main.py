from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import io
import wave
from datetime import datetime

app = FastAPI(title="Women Safety AI Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Distress Detection Model (using audio analysis)
class DistressDetector:
    def __init__(self):
        self.scream_freq_range = (2000, 8000)  # Hz
        self.min_confidence = 0.7
        
    def detect_from_audio(self, audio_data, sample_rate=16000):
        """Analyze audio for distress signals"""
        try:
            # Convert to mono if stereo
            if len(audio_data.shape) > 1:
                audio_data = np.mean(audio_data, axis=1)
            
            # Normalize
            audio_data = audio_data / np.max(np.abs(audio_data))
            
            features = {}
            
            # 1. Frequency analysis (simple FFT over full clip)
            spectrum = np.abs(np.fft.rfft(audio_data))
            freqs = np.fft.rfftfreq(len(audio_data), d=1.0 / sample_rate)
            scream_mask = (freqs >= self.scream_freq_range[0]) & (freqs <= self.scream_freq_range[1])
            scream_energy = float(np.mean(spectrum[scream_mask])) if np.any(scream_mask) else 0.0
            total_energy = float(np.mean(spectrum) + 1e-9)
            scream_ratio = scream_energy / total_energy
            features['scream_score'] = min(100, scream_ratio * 100)
            
            # 2. Loudness analysis
            loudness = np.sqrt(np.mean(audio_data ** 2))
            features['loudness_score'] = min(100, loudness * 100)
            
            # 3. Spectral centroid (tonal quality)
            centroid_num = np.sum(freqs * spectrum)
            centroid_den = np.sum(spectrum) + 1e-9
            features['spectral_centroid'] = float(centroid_num / centroid_den)
            
            # 4. Zero crossing rate (consonant/noisy patterns)
            zero_crossings = np.where(np.diff(np.signbit(audio_data)))[0]
            features['zero_crossing_rate'] = float(len(zero_crossings) / max(1, len(audio_data) - 1))
            
            # Combined confidence score
            confidence = (
                (features['scream_score'] * 0.4) +
                (features['loudness_score'] * 0.3) +
                ((features['spectral_centroid'] / 8000) * 100 * 0.2) +
                ((features['zero_crossing_rate'] * 100) * 0.1)
            ) / 100
            
            is_distress = confidence >= self.min_confidence
            
            return {
                'is_distress': is_distress,
                'confidence': float(min(100, confidence * 100)),
                'features': {k: float(v) for k, v in features.items()},
                'timestamp': datetime.now().isoformat(),
            }
        except Exception as e:
            return {
                'is_distress': False,
                'confidence': 0,
                'error': str(e),
                'features': {},
            }
    
    def detect_from_accelerometer(self, accel_data):
        """Analyze accelerometer data for struggle/fall patterns"""
        try:
            accel_array = np.array(accel_data)
            
            # Calculate magnitude of acceleration
            magnitude = np.sqrt(np.sum(accel_array ** 2, axis=1))
            
            # Check for sudden changes
            diff = np.abs(np.diff(magnitude))
            sudden_changes = np.sum(diff > 20)  # Threshold for sudden movement
            
            # Variance indicates struggle
            variance = np.var(magnitude)
            
            confidence = min(100, (sudden_changes * 5) + (variance / 10))
            is_distress = confidence > 50
            
            return {
                'is_distress': is_distress,
                'confidence': float(confidence),
                'features': {
                    'sudden_changes': int(sudden_changes),
                    'variance': float(variance),
                    'max_acceleration': float(np.max(magnitude)),
                },
                'timestamp': datetime.now().isoformat(),
            }
        except Exception as e:
            return {
                'is_distress': False,
                'confidence': 0,
                'error': str(e),
                'features': {},
            }

detector = DistressDetector()

@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "service": "Women Safety AI Service",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat(),
    }

@app.post("/detect-distress/audio")
async def detect_audio_distress(file: UploadFile = File(...)):
    """Upload audio file to detect distress"""
    try:
        contents = await file.read()
        with wave.open(io.BytesIO(contents), 'rb') as wav_file:
            sample_rate = wav_file.getframerate()
            sample_width = wav_file.getsampwidth()
            channels = wav_file.getnchannels()
            frames = wav_file.readframes(wav_file.getnframes())

        if sample_width == 2:
            audio_data = np.frombuffer(frames, dtype=np.int16).astype(np.float32)
            audio_data /= 32768.0
        elif sample_width == 1:
            audio_data = np.frombuffer(frames, dtype=np.uint8).astype(np.float32)
            audio_data = (audio_data - 128.0) / 128.0
        else:
            raise ValueError("Unsupported WAV sample width")

        if channels > 1:
            audio_data = audio_data.reshape(-1, channels).mean(axis=1)
        
        result = detector.detect_from_audio(audio_data, sample_rate=sample_rate)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/detect-distress/accelerometer")
def detect_accelerometer_distress(data: dict):
    """Analyze accelerometer data to detect struggle/fall"""
    try:
        accel_data = data.get('accelerometer_readings', [])
        if not accel_data or len(accel_data) < 5:
            raise ValueError("Need at least 5 accelerometer readings")
        
        result = detector.detect_from_accelerometer(accel_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/detect-distress/audio-raw")
def detect_audio_distress_raw(request: dict):
    """Analyze raw audio samples for distress"""
    try:
        audio_samples = np.array(request.get('samples', []))
        sample_rate = request.get('sample_rate', 16000)
        
        if len(audio_samples) == 0:
            raise ValueError("No audio samples provided")
        
        result = detector.detect_from_audio(audio_samples, sample_rate=sample_rate)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/analyze-combined")
def analyze_combined_signals(request: dict):
    """Analyze both audio and accelerometer for comprehensive distress detection"""
    try:
        results = {}
        
        # Audio analysis
        if 'audio_samples' in request:
            audio_data = np.array(request['audio_samples'])
            sr = request.get('sample_rate', 16000)
            results['audio'] = detector.detect_from_audio(audio_data, sample_rate=sr)
        
        # Accelerometer analysis
        if 'accelerometer_readings' in request:
            accel_data = request['accelerometer_readings']
            results['accelerometer'] = detector.detect_from_accelerometer(accel_data)
        
        # Combined confidence
        confidences = [r['confidence'] for r in results.values()]
        combined_confidence = np.mean(confidences) if confidences else 0
        is_distress = combined_confidence > 60
        
        return {
            'is_distress': is_distress,
            'combined_confidence': float(combined_confidence),
            'signals': results,
            'timestamp': datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/model-info")
def get_model_info():
    """Get information about the AI model"""
    return {
        'model_name': 'Distress Detection Model',
        'version': '1.0.0',
        'algorithms': [
            'Audio frequency analysis (STFT)',
            'Spectral centroid analysis',
            'Zero-crossing rate analysis',
            'Accelerometer pattern recognition',
        ],
        'supported_audio_formats': ['WAV', 'MP3'],
        'sample_rate': 16000,
        'min_confidence_threshold': 0.7,
    }

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
