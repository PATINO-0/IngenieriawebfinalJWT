const express = require('express');
const passport = require('passport');
const validatorHandler = require('../middlewares/validator.handler');
const AuthService = require('./../services/auth.service');
const UserService = require('./../services/user.service');
const CustomerService = require('./../services/customers.service');
const { registerDto, loginDto } = require('../dtos/auth.dto');

const router = express.Router();
const authService = new AuthService();
const userService = new UserService();
const customerService = new CustomerService();

// ---- LOGIN ----
router.post(
  '/login',
  validatorHandler(loginDto, 'body'),
  passport.authenticate('local', { session: false }),
  async (req, res, next) => {
    try {
      const user = req.user;
      res.json(authService.signToken(user));
    } catch (error) {
      next(error);
    }
  }
);

// ---- REGISTER ----
router.post(
  '/register',
  validatorHandler(registerDto, 'body'),
  async (req, res, next) => {
    try {
      const { email, password, role, name, lastName, phone } = req.body;

      // crea el usuario con rol solicitado
      const newUser = await userService.create({ email, password, role });

      // si es customer, crea su perfil (Customer) enlazado
      let customer = null;
      if (role === 'customer') {
        customer = await customerService.create({
          name,
          lastName,
          phone: phone || null,
          user: { email: newUser.email, password } // password se ignora (ya está hasheado en create)
        });
      }

      res.status(201).json({
        message: 'registered',
        user: newUser,
        customer
      });
    } catch (error) {
      next(error);
    }
  }
);

// ---- RECOVERY / CHANGE-PASSWORD (igual) ----
router.post('/recovery', async (req, res, next) => {
  try {
    const { email } = req.body;
    const rta = await authService.sendRecovery(email);
    res.json(rta);
  } catch (error) {
    next(error);
  }
});

router.post('/change-password', async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const rta = await authService.changePassword(token, newPassword);
    res.json(rta);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
