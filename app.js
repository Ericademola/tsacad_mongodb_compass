const express = require('express');
const { ObjectId } = require('mongodb');
const { connectToDB, getDb } = require('./db');

const app = express();
app.use(express.json());
let db;

// db connection
connectToDB((err) => {
    if (err) {
        console.log(err);
    } else {
        app.listen(port, () => {
            console.log(`Example app listening on port ${port}!`);
        });
    }
    db = getDb();
});

const port = 5879;

app.get('/book', (req, res) => {
    // pagination
    const page = req.query.page || 0;
    const booksPerPage = 3;
    // const skip = (page - 1) * booksPerPage;

    let books = [];
    db.collection("book")
        .find() // cursor toArray forEach
        .sort({ author: 1 })
        .skip(page * booksPerPage)
        .limit(booksPerPage)
        .forEach(bk => books.push(bk))
        .then(() => res.status(200).json(books))
        .catch(err => res.status(500).json({ err: "Could not fetch books" }))
});

app.get('/book/:id', (req, res) => {
    if (ObjectId.isValid(req.params.id)) {
        db.collection("book")
            .findOne({ _id: new ObjectId(req.params.id) })
            .then(book => res.status(200).json(book))
            .catch(err => res.status(500).json({ err: "Could not fetch book" }))
    } else {
        return res.status(500).json({ err: "Invalid ObjectId" });
    }
});

app.post('/book', (req, res) => {
    const book = req.body;
    if (book.title && book.pages && book.author) {
        db.collection("book").insertOne(book)
            .then(result => res.status(201).json(result))
            .catch(err => res.status(500).json({ err: "Could not add book" }))
    } else {
        return res.status(400).json({ err: "Missing book details" });
    }
});

app.delete('/book/:id', (req, res) => {
    if (ObjectId.isValid(req.params.id)) {
        db.collection("book")
            .deleteOne({ _id: new ObjectId(req.params.id) })
            .then(result => res.status(200).json(result))
            .catch(err => res.status(500).json({ err: "Could not delete book" }))
    } else {
        return res.status(500).json({ err: "Invalid ObjectId" });
    }
});

app.patch('/book/:id', (req, res) => {
    const updates = req.body;
    if (ObjectId.isValid(req.params.id)) {
        db.collection("book")
            .updateOne({ _id: new ObjectId(req.params.id) }, { $set: updates })
            .then(result => res.status(200).json(result))
            .catch(err => res.status(500).json({ err: "Could not update book" }))
    } else {
        return res.status(500).json({ err: "Invalid ObjectId" });
    }
});
