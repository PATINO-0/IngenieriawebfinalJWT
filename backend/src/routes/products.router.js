const express = require('express');
const passport = require('passport');

const ProductsService = require('./../services/product.service');
const validatorHandler = require('./../middlewares/validator.handler');
const { checkRoles } = require('./../middlewares/auth.handler');
const {
  createProductDto,
  updateProductDto,
  getProductDto,
  queryProductDto
} = require('../dtos/product.dto');

const router = express.Router();
const service = new ProductsService();

// Listado y detalle (si los quieres públicos, quita passport y checkRoles)
router.get('/',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin', 'seller', 'customer'),
  validatorHandler(queryProductDto, 'query'),
  async (req, res, next) => {
    try {
      const products = await service.find(req.query);
      res.json(products);
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin', 'seller', 'customer'),
  validatorHandler(getProductDto, 'params'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const product = await service.findOne(id);
      res.json(product);
    } catch (error) {
      next(error);
    }
  }
);

// Crear: admin y seller
router.post('/',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin', 'seller'),
  validatorHandler(createProductDto, 'body'),
  async (req, res, next) => {
    try {
      const body = req.body;
      const user = req.user; // { sub, role }
      const newProduct = await service.create(body, user);
      res.status(201).json(newProduct);
    } catch (error) {
      next(error);
    }
  }
);

// Editar: admin y seller, pero seller solo si es dueño
router.patch('/:id',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin', 'seller'),
  validatorHandler(getProductDto, 'params'),
  validatorHandler(updateProductDto, 'body'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const body = req.body;
      const user = req.user;
      const product = await service.updateWithAuth(id, body, user);
      res.json(product);
    } catch (error) {
      next(error);
    }
  }
);

// Eliminar: admin y seller, pero seller solo si es dueño
router.delete('/:id',
  passport.authenticate('jwt', { session: false }),
  checkRoles('admin', 'seller'),
  validatorHandler(getProductDto, 'params'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = req.user;
      const rta = await service.deleteWithAuth(id, user);
      res.status(200).json(rta);
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
