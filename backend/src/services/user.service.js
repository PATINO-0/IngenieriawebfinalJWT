const boom = require('@hapi/boom');
const bcrypt = require('bcrypt');
const { models } = require('../db/sequelize');

const VALID_ROLES = new Set(['admin', 'seller', 'customer']);

class UserService {
  constructor() {}

  async create(data) {
    const { email, password, role } = data;

    if (!VALID_ROLES.has(role)) {
      throw boom.badRequest('Invalid role. Use admin, seller or customer');
    }

    const exists = await models.User.findOne({ where: { email } });
    if (exists) throw boom.conflict('email already registered');

    const hash = await bcrypt.hash(password, 10);
    const newUser = await models.User.create({
      email,
      password: hash,
      role,
    });
    delete newUser.dataValues.password;
    return newUser;
  }

  async find() {
    const rta = await models.User.findAll({ include: ['customer'] });
    return rta;
  }

  async findByEmail(email) {
    const rta = await models.User.findOne({ where: { email } });
    return rta;
  }

  async findOne(id) {
    const user = await models.User.findByPk(id);
    if (!user) throw boom.notFound('user not found');
    return user;
  }

  async update(id, changes) {
    if (changes.role && !VALID_ROLES.has(changes.role)) {
      throw boom.badRequest('Invalid role');
    }
    const user = await this.findOne(id);
    const rta = await user.update(changes);
    return rta;
  }

  async delete(id) {
    const user = await this.findOne(id);
    await user.destroy();
    return { id };
  }
}

module.exports = UserService;
