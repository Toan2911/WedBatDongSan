const express = require('express');
const router = express.Router();


router.get('/api/register', (req, res) => {

    res.render('cc.ejs')
});
router.get('/12', (req, res) => {

    res.render('test.ejs')
});
router.get('/api/admin', (req, res) => {


    res.render('admin.ejs')
});
router.get('/home', (req, res) => {

    res.render('home.ejs')
});

router.get('/123', (req, res) => {

    res.render('admin.ejs')
});


module.exports = router