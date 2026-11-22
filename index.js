const express = require('express');
const app = express();

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static('static'));

require('./route/index')(app);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).end('Problem...');
});

app.listen(3000, function () {
    console.log('Hello :3000');
});
