const categoryService = require('../services/category-service');


class categoryController {

    async createProfile(req, res){
        return await categoryService.createProfile(req, res);
    }

    async login(req, res){
        return await categoryService.login(req, res);
    }
    async createCategory(req, res){
        return await categoryService.createCategory(req, res);
    }

    async getCategories(req, res){
        return await categoryService.getCategories(req, res);

    }

    async getCategoryById(req, res){
        return await categoryService.getCategoryById(req, res);
    }

    async updateCategory(req, res){
        return await categoryService.editCategory(req, res);
    }

    async deleteCategory(req, res){
        return await categoryService.deleteCategory(req, res);  
    }
}

module.exports = new categoryController();