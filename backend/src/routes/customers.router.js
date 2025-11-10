const express = require('express');
const passport = require('passport');

const CustomerService = require('../services/customers.service');
const validationHandler = require('../middlewares/validator.handler');
const { createCustomerDto, getCustomerDto, updateCustomerDto } = require('../dtos/customer.dto');
const { checkRoles } = require('../middlewares/auth.handler');

const router = express.Router();
const service = new CustomerService();

// Solo admin puede ver/gestionar clientes (el customer normal verá su perfil vía /profile/my-user)
router.get('/',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin'),
  async (req, res, next) => {
    try {
      res.json(await service.find());
    } catch (error) {
      next(error);
    }
  }
);

router.post('/',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin'),
  validationHandler(createCustomerDto, 'body'),
  async (req, res, next) => {
    try {
      const body = req.body;
      res.status(201).json(await service.create(body));
    } catch (error) {
      next(error);
    }
  }
);

router.patch('/:id',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin'),
  validationHandler(getCustomerDto, 'params'),
  validationHandler(updateCustomerDto, 'body'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const body = req.body;
      res.status(201).json(await service.update(id, body));
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin'),
  validationHandler(getCustomerDto, 'params'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      res.status(200).json(await service.delete(id));
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
