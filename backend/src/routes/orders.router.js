const express = require('express');
const passport = require('passport');
const validatorHandler = require('../middlewares/validator.handler');
const { getOrderDto, addItemDto } = require('../dtos/order.dto');
const OrderService = require('../services/order.service');

const router = express.Router();
const service = new OrderService();

// Ver una orden por id (admin puede ver cualquiera; dueño puede ver la suya)
router.get('/:id',
  passport.authenticate('jwt', { session: false }),
  validatorHandler(getOrderDto, 'params'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const payload = req.user;
      const order = await service.findOneSecured(id, payload);
      res.json(order);
    } catch (error) {
      next(error);
    }
  }
);

// Crear orden SIEMPRE para el usuario autenticado
router.post('/',
  passport.authenticate('jwt', { session: false }),
  async (req, res, next) => {
    try {
      const payload = req.user;
      const newOrder = await service.createByUser(payload.sub);
      res.status(201).json(newOrder);
    } catch (error) {
      next(error);
    }
  }
);

// Agregar item a MI orden
router.post('/add-item',
  passport.authenticate('jwt', { session: false }),
  validatorHandler(addItemDto, 'body'),
  async (req, res, next) => {
    try {
      const body = req.body;
      const payload = req.user;
      const newItem = await service.addItemByUser(payload.sub, body);
      res.status(201).json(newItem);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
