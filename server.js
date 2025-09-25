const express = require('express');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const app = express();
const port = 3000;

// Настройка хранилища для multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Настройка EJS в качестве шаблонизатора
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware для обработки данных формы и статических файлов
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Простое хранилище задач в памяти
let tasks = [];

// Маршрут для отображения главной страницы
app.get('/', (req, res) => {
    const statusFilter = req.query.status;
    let filteredTasks = tasks;

    if (statusFilter && statusFilter !== 'all') {
        filteredTasks = tasks.filter(task => task.status === statusFilter);
    }

    res.render('index', { tasks: filteredTasks, currentFilter: statusFilter || 'all' });
});

// Маршрут для добавления новой задачи
app.post('/add', upload.single('taskFile'), (req, res) => {
    const { taskTitle, taskStatus, taskDueDate } = req.body;
    const newTask = {
        id: uuidv4(),
        title: taskTitle,
        status: taskStatus,
        dueDate: taskDueDate,
        file: req.file ? req.file.filename : null,
        filePath: req.file ? `/uploads/${req.file.filename}` : null
    };
    tasks.push(newTask);
    res.redirect('/');
});

// Маршрут для обновления статуса задачи
app.post('/update-status/:id', (req, res) => {
    const taskId = req.params.id;
    const { newStatus } = req.body;
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
    }
    res.redirect(req.get('referer') || '/');
});


// Маршрут для удаления задачи
app.post('/delete/:id', (req, res) => {
    const taskId = req.params.id;
    tasks = tasks.filter(task => task.id !== taskId);
    res.redirect('/');
});


app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});