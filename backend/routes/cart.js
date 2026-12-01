const router = require("express").Router();
const mongoose = require("mongoose");
const User = require("../models/user");
const Book = require("../models/book");
const { authenticateToken } = require("./userAuth");


//PUT BOOK TO CART
router.put("/add-to-cart", authenticateToken, async (req, res) => {
    try {
        const bookid = req.headers.bookid;
        const userId = req.user.id;
        if (!mongoose.Types.ObjectId.isValid(bookid)) {
            return res.status(400).json({ message: "A valid book id is required" });
        }
        const book = await Book.findById(bookid).select("_id");
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }
        const user = await User.findById(userId).select("cart");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const alreadyInCart = user.cart.some((item) => item.toString() === bookid);
        if (alreadyInCart) {
            return res.json({ status: "Success", message: "Book is already in the cart" });
        }
        await User.findByIdAndUpdate(userId, { $addToSet: { cart: book._id } });
        return res.json({ status: "Success", message: "Book added to cart" });
    } catch (error) {
        console.error("Failed to add book to cart:", error.message);
        return res.status(500).json({ message: "Unable to add this book to your cart" });
    }
});

//REMOVE BOOK FROM CART
router.put("/remove-from-cart/:bookid", authenticateToken, async (req, res) => {
    try {
        const { bookid } = req.params;
        await User.findByIdAndUpdate(req.user.id,{ $pull: { cart: bookid }, });
        return res.json({status: "Success",message: "Book removed from the cart",});
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "An error occurred",
        });
    }
});

//GET CART OF A PARTICULAR USER
router.get("/get-user-cart", authenticateToken, async (req, res) => {
    try {
        const userData= await User.findById(req.user.id).populate("cart");
        if (!userData) {
            return res.status(404).json({ message: "User not found" });
        }
        const cart = userData.cart ? userData.cart.filter(item => item !== null).reverse() : [];

        return res.json({status: "Success",data: cart, });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "An error occurred",
        });
    }
});

module.exports=router;
