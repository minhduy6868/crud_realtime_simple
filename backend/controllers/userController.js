const User = require('../models/User');

class UserController {
  // GET /api/users - Lấy tất cả users
  static async getAllUsers(req, res) {
    try {
      const users = await User.getAll();
      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      console.error('Lỗi lấy danh sách users:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy danh sách users'
      });
    }
  }

  // GET /api/users/:id - Lấy user theo ID
  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.getById(id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Lỗi lấy user:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi lấy user'
      });
    }
  }

  // POST /api/users - Tạo user mới
  static async createUser(req, res) {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          success: false,
          message: 'Tên và email là bắt buộc'
        });
      }

      const newUser = await User.create({ name, email });
      
      // Emit socket event
      req.io.emit('user_created', newUser);

      res.status(201).json({
        success: true,
        data: newUser,
        message: 'Tạo user thành công'
      });
    } catch (error) {
      console.error('Lỗi tạo user:', error);
      
      if (error.code === '23505') { // Unique constraint violation
        return res.status(400).json({
          success: false,
          message: 'Email đã tồn tại'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi server khi tạo user'
      });
    }
  }

  // PUT /api/users/:id - Cập nhật user
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { name, email } = req.body;

      if (!name || !email) {
        return res.status(400).json({
          success: false,
          message: 'Tên và email là bắt buộc'
        });
      }

      const updatedUser = await User.update(id, { name, email });

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      // Emit socket event
      req.io.emit('user_updated', updatedUser);

      res.json({
        success: true,
        data: updatedUser,
        message: 'Cập nhật user thành công'
      });
    } catch (error) {
      console.error('Lỗi cập nhật user:', error);
      
      if (error.code === '23505') { // Unique constraint violation
        return res.status(400).json({
          success: false,
          message: 'Email đã tồn tại'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Lỗi server khi cập nhật user'
      });
    }
  }

  // DELETE /api/users/:id - Xóa user
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const deletedUser = await User.delete(id);

      if (!deletedUser) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy user'
        });
      }

      // Emit socket event
      req.io.emit('user_deleted', { id: deletedUser.id });

      res.json({
        success: true,
        data: deletedUser,
        message: 'Xóa user thành công'
      });
    } catch (error) {
      console.error('Lỗi xóa user:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi xóa user'
      });
    }
  }
}

module.exports = UserController;
