from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.util import Inches, Pt


OUT_FILE = Path('/Users/yogesh/Desktop/W/Women_Safety_Software_System_Presentation.pptx')

DARK = RGBColor(15, 23, 42)
CARD = RGBColor(30, 41, 59)
WHITE = RGBColor(255, 255, 255)
MUTED = RGBColor(226, 232, 240)
ACCENT = RGBColor(239, 68, 68)
TEAL = RGBColor(14, 165, 233)
GOLD = RGBColor(245, 158, 11)


def add_bg(slide, prs):
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = DARK
    bar = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, 0, 0, prs.slide_width, Inches(0.16))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT
    bar.line.fill.background()


def add_title(slide, title, subtitle=None):
    title_box = slide.shapes.add_textbox(Inches(0.6), Inches(0.42), Inches(12.1), Inches(0.8))
    p = title_box.text_frame.paragraphs[0]
    r = p.add_run()
    r.text = title
    r.font.size = Pt(28)
    r.font.bold = True
    r.font.color.rgb = WHITE
    if subtitle:
        sub_box = slide.shapes.add_textbox(Inches(0.62), Inches(1.05), Inches(11.8), Inches(0.4))
        p2 = sub_box.text_frame.paragraphs[0]
        r2 = p2.add_run()
        r2.text = subtitle
        r2.font.size = Pt(12)
        r2.font.color.rgb = MUTED


def add_bullets(slide, items, left, top, width, height, font_size=18, color=WHITE):
    box = slide.shapes.add_textbox(left, top, width, height)
    tf = box.text_frame
    tf.clear()
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        p.font.size = Pt(font_size)
        p.font.color.rgb = color
        p.space_after = Pt(8)
    return box


def add_card(slide, x, y, w, h, title, body, accent=TEAL):
    card = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, x, y, w, h)
    card.fill.solid()
    card.fill.fore_color.rgb = CARD
    card.line.color.rgb = RGBColor(71, 85, 105)

    strip = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, x, y, Inches(0.16), h)
    strip.fill.solid()
    strip.fill.fore_color.rgb = accent
    strip.line.fill.background()

    tb = slide.shapes.add_textbox(x + Inches(0.25), y + Inches(0.14), w - Inches(0.35), h - Inches(0.18))
    tf = tb.text_frame
    tf.clear()
    p1 = tf.paragraphs[0]
    r1 = p1.add_run()
    r1.text = title
    r1.font.size = Pt(18)
    r1.font.bold = True
    r1.font.color.rgb = WHITE
    p2 = tf.add_paragraph()
    p2.text = body
    p2.font.size = Pt(13)
    p2.font.color.rgb = MUTED


def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Slide 1
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(
        slide,
        'Women Safety Software System',
        'Emergency alerts, live tracking, AI distress detection, and guardian monitoring in one platform.'
    )
    add_card(
        slide,
        Inches(0.7), Inches(2.0), Inches(7.0), Inches(2.8),
        'Project Snapshot',
        'A mobile + web + AI solution built to help women raise alerts fast, share their live location, and keep trusted contacts informed in real time.',
        accent=ACCENT,
    )
    add_bullets(
        slide,
        [
            'One-tap SOS flow for family and police',
            'Live location SMS with a secure tracking link valid for at least 1 hour',
            'Web dashboard for guardians and emergency monitoring',
        ],
        Inches(8.0), Inches(2.15), Inches(4.5), Inches(2.2), font_size=16
    )

    # Slide 2
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Problem Statement', 'The system addresses a simple but critical need: get help quickly and accurately when danger occurs.')
    add_card(slide, Inches(0.7), Inches(1.8), Inches(3.9), Inches(2.0), 'Delay matters', 'A few seconds can decide whether help arrives in time.', accent=ACCENT)
    add_card(slide, Inches(4.75), Inches(1.8), Inches(3.9), Inches(2.0), 'Location is critical', 'Responders need current location and area name, not just a call or text.', accent=TEAL)
    add_card(slide, Inches(8.8), Inches(1.8), Inches(3.8), Inches(2.0), 'Signals can be missed', 'AI can detect distress through audio and movement patterns.', accent=GOLD)
    add_bullets(slide, [
        'Trusted contacts need actionable alerts.',
        'Tracking must stay active during an evolving emergency.',
        'The alert flow must be simple enough to use under stress.',
    ], Inches(0.95), Inches(4.3), Inches(11.2), Inches(1.5), font_size=17, color=MUTED)

    # Slide 3
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Solution Overview', 'A multi-layer architecture combining mobile, backend, dashboard, notifications, and AI.')
    add_card(slide, Inches(0.7), Inches(1.75), Inches(2.85), Inches(3.7), 'Mobile App', 'SOS button, live location sharing, trusted contacts, and offline-friendly alerts.', accent=ACCENT)
    add_card(slide, Inches(3.75), Inches(1.75), Inches(2.85), Inches(3.7), 'Backend API', 'Node.js and Express handle auth, SOS orchestration, location history, and notifications.', accent=TEAL)
    add_card(slide, Inches(6.8), Inches(1.75), Inches(2.85), Inches(3.7), 'Dashboard', 'React and Leaflet display live location, incidents, and emergency status.', accent=GOLD)
    add_card(slide, Inches(9.85), Inches(1.75), Inches(2.75), Inches(3.7), 'AI Service', 'FastAPI analyzes distress signals from audio and accelerometer data.', accent=RGBColor(168, 85, 247))

    # Slide 4
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Core Features', 'What the project currently delivers')
    add_bullets(slide, [
        'One-tap SOS alerts to family and police numbers',
        'Live location tracking and route history',
        'Public tracking link in SMS, valid for at least 1 hour',
        'Area name resolution for readable location updates',
        'Safe-route incident heatmap in the dashboard',
        'AI-based distress detection for audio and motion data',
    ], Inches(0.9), Inches(1.75), Inches(6.6), Inches(4.7), font_size=19)
    add_card(slide, Inches(7.7), Inches(1.8), Inches(4.8), Inches(1.25), 'Live Location SMS', 'Recipients get area name, coordinates, and a secure tracking URL.', accent=TEAL)
    add_card(slide, Inches(7.7), Inches(3.2), Inches(4.8), Inches(1.25), 'Emergency Mode', 'Family and police alerts are sent together from the SOS workflow.', accent=ACCENT)
    add_card(slide, Inches(7.7), Inches(4.6), Inches(4.8), Inches(1.25), 'Dashboard Control', 'Guardians can copy or share the live tracking link from the web app.', accent=GOLD)

    # Slide 5
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Emergency Flow', 'How the system behaves during an emergency')
    steps = [
        ('1', 'User triggers SOS', 'The mobile app or dashboard sends a distress request with the latest location.'),
        ('2', 'Backend records state', 'Location is saved, sharing is enabled, and trusted contacts are gathered.'),
        ('3', 'SMS notifications go out', 'Family and police receive the alert, area name, and live tracking link.'),
        ('4', 'Tracking stays active', 'Recipients can follow the secure page and monitor refreshed coordinates for at least one hour.'),
    ]
    for i, (num, title, body) in enumerate(steps):
        x = Inches(0.8) + Inches(3.1) * (i % 2)
        y = Inches(1.8) + Inches(1.55) * (i // 2)
        add_card(slide, x, y, Inches(5.8), Inches(1.2), f'{num}. {title}', body, accent=TEAL if i % 2 == 0 else ACCENT)

    # Slide 6
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Technology Stack', 'Built with a practical, production-oriented stack')
    add_card(slide, Inches(0.8), Inches(1.75), Inches(5.8), Inches(3.8), 'Application Layer', 'Frontend: React, MUI, Leaflet, React Router\nBackend: Node.js, Express, Mongoose, JWT\nNotifications: Twilio SMS and Socket.io real-time events', accent=TEAL)
    add_card(slide, Inches(6.75), Inches(1.75), Inches(5.8), Inches(3.8), 'Platform Layer', 'AI Service: Python FastAPI and NumPy-based signal analysis\nSecurity: Helmet, rate limiting, encrypted location storage\nData: MongoDB with location history and SOS event records', accent=GOLD)
    add_bullets(slide, [
        'OpenStreetMap replaces API-key dependent map rendering in the dashboard.',
        'Live tracking links are tokenized and time-limited.',
    ], Inches(1.0), Inches(5.7), Inches(11.2), Inches(0.8), font_size=16, color=MUTED)

    # Slide 7
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Security and Reliability', 'Design choices intended to reduce risk and improve response time')
    add_card(slide, Inches(0.7), Inches(1.8), Inches(3.9), Inches(2.0), 'Authenticated Access', 'JWT-based auth protects user and tracking endpoints.', accent=ACCENT)
    add_card(slide, Inches(4.75), Inches(1.8), Inches(3.9), Inches(2.0), 'Encrypted Data', 'Location data is encrypted at rest before storage.', accent=TEAL)
    add_card(slide, Inches(8.8), Inches(1.8), Inches(3.8), Inches(2.0), 'Rate Limits', 'SOS and location update flows are controlled to reduce abuse.', accent=GOLD)
    add_card(slide, Inches(2.0), Inches(4.25), Inches(4.3), Inches(1.75), 'Time-Limited Tracking', 'Live location links expire after a minimum of 1 hour.', accent=RGBColor(168, 85, 247))
    add_card(slide, Inches(6.6), Inches(4.25), Inches(4.3), Inches(1.75), 'Fallback Behavior', 'If some services fail, the app still surfaces the latest safe state.', accent=RGBColor(34, 197, 94))

    # Slide 8
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide, prs)
    add_title(slide, 'Impact and Next Steps', 'The project already solves the core emergency workflow and can be extended further.')
    add_bullets(slide, [
        'Immediate impact: faster emergency response and clearer location sharing.',
        'Operational value: guardians can view live tracking from mobile and web.',
        'Future upgrades: richer alerts, multi-contact sharing preferences, and native app polish.',
        'Optional additions: live map inside the tracking page, multilingual SMS, and push follow-up.',
    ], Inches(0.95), Inches(1.8), Inches(11.2), Inches(3.0), font_size=18)
    add_card(slide, Inches(0.95), Inches(5.25), Inches(11.25), Inches(1.0), 'Project Summary', 'Women Safety Software System combines mobile SOS, live tracking, AI distress detection, and dashboard monitoring into one coordinated response platform.', accent=ACCENT)

    prs.save(OUT_FILE)
    print(f'Created {OUT_FILE}')


if __name__ == '__main__':
    build_deck()
