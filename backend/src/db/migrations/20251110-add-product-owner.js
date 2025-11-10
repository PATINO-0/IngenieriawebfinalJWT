'use strict';

const { PRODUCT_TABLE } = require('./../models/product.model');
const { USER_TABLE } = require('./../models/user.model');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn(PRODUCT_TABLE, 'created_by_user_id', {
      field: 'created_by_user_id',
      allowNull: true,
      type: Sequelize.DataTypes.INTEGER,
      references: {
        model: USER_TABLE,
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn(PRODUCT_TABLE, 'created_by_user_id');
  }
};
