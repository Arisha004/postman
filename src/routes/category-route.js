const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth-middleware');
const upload = require('../middlewares/multer-middleware');

const categoryController = require('../controller/category-controller');


router.post('/create-profile', upload.fields([
    { name: 'profilePicture', maxCount: 1 }
]), categoryController.createProfile);
// router.post('/login', categoryController.login);
router.post(
  '/create',
  upload.fields([
    { name: 'categoryImages', maxCount: 5 }
  ]),
  authMiddleware,
  categoryController.createCategory
);
router.get('/getCategories', authMiddleware, categoryController.getCategories);
router.get('/getCategoryById/:id', authMiddleware, categoryController.getCategoryById);
router.patch('/update/:id', authMiddleware, upload.fields([{ name: 'categoryImages', maxCount: 5 }]), categoryController.updateCategory);
router.delete('/delete/:id', authMiddleware, categoryController.deleteCategory);

module.exports = router;