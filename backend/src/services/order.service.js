const boom = require('@hapi/boom');
const { models } = require('../db/sequelize');

class OrderService {
  constructor(){}

  async _findCustomerIdByUser(userId) {
    const customer = await models.Customer.findOne({
      where: { userId: userId }
    });
    if (!customer) {
      throw boom.badRequest('The authenticated user has no Customer profile');
    }
    return customer.id;
  }

  // Crea una orden para el usuario autenticado
  async createByUser(userId) {
    const customerId = await this._findCustomerIdByUser(userId);
    const newOrder = await models.Order.create({ customerId });
    return newOrder;
  }

  // Agrega item validando pertenencia de la orden al usuario
  async addItemByUser(userId, { orderId, productId, amount }) {
    const customerId = await this._findCustomerIdByUser(userId);
    const order = await models.Order.findByPk(orderId);
    if (!order) throw boom.notFound('order not found');
    if (order.customerId !== customerId) throw boom.unauthorized('Not your order');

    const product = await models.Product.findByPk(productId);
    if (!product) throw boom.notFound('product not found');

    const newItem = await models.OrderProduct.create({ orderId, productId, amount });
    return newItem;
  }

  // Solo admin o dueño puede ver
  async findOneSecured(id, payload) {
    const order = await models.Order.findByPk(id, {
      include: [
        { association: 'customer', include: ['user'] },
        'items'
      ]
    });
    if (!order) throw boom.notFound('order not found');

    const isOwner = order.customer && order.customer.user && order.customer.user.id === payload.sub;
    const isAdmin = payload.role === 'admin';
    if (!isOwner && !isAdmin) throw boom.unauthorized();

    return order;
  }

  // Para /profile/my-orders (ya usas include con where por userId)
  async findByUser(userId) {
    const orders = await models.Order.findAll({
      where: { '$customer.user.id$': userId },
      include: [{ association: 'customer', include: ['user'] }]
    });
    return orders;
  }

  // (Opcional) Métodos legacy si aún los usas en alguna parte
  async findOne(id) {
    const order = await models.Order.findByPk(id, {
      include: [
        { association: 'customer', include: ['user'] },
        'items'
      ]
    });
    if (!order) throw boom.notFound('order not found');
    return order;
  }

  async update(id, changes) {
    const order = await this.findOne(id);
    const rta = await order.update(changes);
    return rta;
  }

  async delete(id) {
    const order = await this.findOne(id);
    await order.destroy();
    return { id };
  }
}

module.exports = OrderService;
