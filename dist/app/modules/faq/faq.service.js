"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaqService = void 0;
const QueryBuilder_1 = require("../../utils/QueryBuilder");
const faq_model_1 = require("./faq.model");
const createFaq = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield faq_model_1.Faq.create(payload);
    return result;
});
const getAllFaqs = (query) => __awaiter(void 0, void 0, void 0, function* () {
    // Allows searching for specific keywords in the questions or answers
    const searchableFields = ['title', 'description'];
    const queryBuilder = new QueryBuilder_1.QueryBuilder(faq_model_1.Faq.find(), query)
        .search(searchableFields)
        .filter()
        .sort()
        .fields()
        .paginate();
    const [data, meta] = yield Promise.all([
        queryBuilder.build(),
        queryBuilder.getMeta()
    ]);
    return { data, meta };
});
const getSingleFaq = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield faq_model_1.Faq.findById(id);
    if (!result) {
        throw new Error("FAQ not found");
    }
    return result;
});
const updateFaq = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield faq_model_1.Faq.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true
    });
    if (!result) {
        throw new Error("FAQ not found");
    }
    return result;
});
const deleteFaq = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield faq_model_1.Faq.findByIdAndDelete(id);
    if (!result) {
        throw new Error("FAQ not found");
    }
    return null;
});
exports.FaqService = {
    createFaq,
    getAllFaqs,
    getSingleFaq,
    updateFaq,
    deleteFaq
};
