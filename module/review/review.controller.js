import { review } from "./review.model.js";
import { product } from "../../DB/model/product.model.js";
import { asynchandler } from "../../utils/response/error.response.js";

// Create Review

export const createReview = asynchandler(async (req, res, next) => {

    const { productId, userName } = req.body;

    const existing = await review.findOne({ productId, userName });

    if (existing) {
        return next(new Error("You already reviewed this product", { cause: 400 }));
    }

    const newReview = await review.create(req.body);

    await calcAverage(newReview.productId);

    return res.status(201).json({
        message: "Review created successfully",
        review: newReview
    });
});


// Get All Reviews

export const getAllReviews = asynchandler(async (req, res, next) => {

    const reviews = await review.find().populate("productId");

    return res.status(200).json({
        message: "Reviews retrieved successfully",
        results: reviews.length,
        reviews
    });
});


// Get Review By ID

export const getReviewById = asynchandler(async (req, res, next) => {

    const { id } = req.params;

    const foundReview = await review.findById(id);

    if (!foundReview) {
        return next(new Error("Review not found", { cause: 404 }));
    }

    return res.status(200).json({
        message: "Review retrieved successfully",
        review: foundReview
    });
});


//  Update Review

export const updateReviewById = asynchandler(async (req, res, next) => {

    const { id } = req.params;

    const updatedReview = await review.findByIdAndUpdate(
        id,
        req.body,
        { new: true }
    );

    if (!updatedReview) {
        return next(new Error("Review not found", { cause: 404 }));
    }

    await calcAverage(updatedReview.productId);

    return res.status(200).json({
        message: "Review updated successfully",
        review: updatedReview
    });
});


// Delete Review

export const deleteReviewById = asynchandler(async (req, res, next) => {

    const { id } = req.params;

    const deletedReview = await review.findByIdAndDelete(id);

    if (!deletedReview) {
        return next(new Error("Review not found", { cause: 404 }));
    }

    await calcAverage(deletedReview.productId);

    return res.status(200).json({
        message: "Review deleted successfully"
    });
});


// average

const calcAverage = async (productId) => {

    const stats = await review.aggregate([
        { $match: { productId } },
        {
            $group: {
                _id: "$productId",
                avgRating: { $avg: "$rating" },
                count: { $sum: 1 }
            }
        }
    ]);

    if (stats.length > 0) {
        await product.findByIdAndUpdate(productId, {
            averageRating: stats[0].avgRating,
            reviewCount: stats[0].count
        });
    } else {
        await product.findByIdAndUpdate(productId, {
            averageRating: 0,
            reviewCount: 0
        });
    }
};

