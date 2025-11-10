const { Op } = require('sequelize');
const boom = require('@hapi/boom');
const { models } = require('../db/sequelize');

class ProductsService {

  async create(data, user) {
    // Adjunta el dueño al crear
    const category = await models.Category.findByPk(data.categoryId);
    if (!category) {
      throw boom.notFound('category not found');
    }
    const newProduct = await models.Product.create({
      ...data,
      createdByUserId: user?.sub ?? null, // dueño = usuario del JWT (si existe)
    });
    return newProduct;
  }

  async find(query) {
    const options = {
      include: ['category'],
      where: {}
    };
    const { limit, offset } = query;
    if (limit && offset) {
      options.limit = limit;
      options.offset = offset;
    }
    const { price } = query;
    if (price) {
      options.where.price = price;
    }
    const { price_min, price_max } = query;
    if (price_min && price_max) {
      options.where.price = {
        [Op.gte]: price_min,
        [Op.lte]: price_max,
      };
    }
    const products = await models.Product.findAll(options);
    return products;
  }

  async findOne(id) {
    const product = await models.Product.findByPk(id, {
      include: ['category', 'owner'] // owner opcional, útil para el front
    });
    if (!product) {
      throw boom.notFound('product not found');
    }
    return product;
  }

  // Editar respetando permisos
  async updateWithAuth(id, changes, user) {
    const product = await this.findOne(id);

    // ADMIN puede todo. SELLER solo si es dueño.
    if (user.role === 'admin' || product.createdByUserId === user.sub) {
      const rta = await product.update(changes);
      return rta;
    }
    throw boom.unauthorized('you cannot edit this product');
  }

  // Eliminar respetando permisos
  async deleteWithAuth(id, user) {
    const product = await this.findOne(id);

    // ADMIN puede todo. SELLER solo si es dueño.
    if (user.role === 'admin' || product.createdByUserId === user.sub) {
      await product.destroy();
      return { id };
    }
    throw boom.unauthorized('you cannot delete this product');
  }
}

module.exports = ProductsService;
