const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');

// GET /api/users - Lấy tất cả users
router.get('/', UserController.getAllUsers);

// GET /api/users/:id - Lấy user theo ID
router.get('/:id', UserController.getUserById);

// POST /api/users - Tạo user mới
router.post('/', UserController.createUser);

// PUT /api/users/:id - Cập nhật user
router.put('/:id', UserController.updateUser);

// DELETE /api/users/:id - Xóa user
router.delete('/:id', UserController.deleteUser);

module.exports = router;
