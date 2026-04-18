import Joi from 'joi';

export const validateRegister = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/).required(),
    password: Joi.string().min(8).required(),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
  });
  return schema.validate(data);
};

export const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });
  return schema.validate(data);
};

export const validateContactAdd = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    phone: Joi.string().pattern(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/).required(),
    relationship: Joi.string().valid('family', 'friend', 'colleague', 'other').required(),
    priority: Joi.number().min(1).max(5),
  });
  return schema.validate(data);
};

export const validateLocationUpdate = (data) => {
  const schema = Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
  });
  return schema.validate(data);
};

export const validateIncidentReport = (data) => {
  const schema = Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    category: Joi.string().valid('harassment', 'theft', 'accident', 'assault', 'other').required(),
    description: Joi.string().max(500),
  });
  return schema.validate(data);
};

export const validateSOSConfig = (data) => {
  const schema = Joi.object({
    distressThreshold: Joi.number().min(1).max(100),
    autoTriggerEnabled: Joi.boolean(),
    shakeSensitivity: Joi.number().min(1).max(10),
  });
  return schema.validate(data);
};
