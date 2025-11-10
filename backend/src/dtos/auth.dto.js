const Joi = require('joi');

const roles = ['admin', 'seller', 'customer'];

const email = Joi.string().email().required();
const password = Joi.string().min(8).required();
const role = Joi.string().valid(...roles).required();

const name = Joi.string().min(3).max(30);
const lastName = Joi.string().min(2).max(50);
const phone = Joi.string().allow('', null);

const registerDto = Joi.object({
  email,
  password,
  role,
  // Datos de perfil (solo obligatorios si role = customer)
  name: Joi.when('role', { is: 'customer', then: name.required(), otherwise: name.optional() }),
  lastName: Joi.when('role', { is: 'customer', then: lastName.required(), otherwise: lastName.optional() }),
  phone: Joi.when('role', { is: 'customer', then: phone.optional(), otherwise: phone.optional() }),
});

const loginDto = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

module.exports = { registerDto, loginDto, roles };
