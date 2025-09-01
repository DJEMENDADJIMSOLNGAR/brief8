const express = require('express');
const { Client } = require('pg');

const app = express();
app.use(express.json());

const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'taskmanager',
    password: 'divine', 
    port: 5432,
});

client.connect()
    .then(() => console.log('Connecté à PostgreSQL'))
    .catch(err => console.error('Erreur de connexion', err.stack));

app.post('/tasks', async (req, res) => {
    const { title } = req.body; 
    try {
        const result = await client.query('INSERT INTO tasks (title) VALUES ($1) RETURNING *', [title]);
        res.status(201).json(result.rows[0]); 
    } catch (error) {
        console.error('Erreur lors de la création de la tâche', error);
        res.status(500).json({ error: 'Erreur lors de la création de la tâche' });
    }
});

app.get('/tasks', async (req, res) => {
    try {
        const result = await client.query('SELECT * FROM tasks');
        res.status(200).json(result.rows); 
    } catch (error) {
        console.error('Erreur lors de la récupération des tâches', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des tâches' });
    }
});

app.put('/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const { title, completed } = req.body; 
    try {
        const result = await client.query('UPDATE tasks SET title = $1, completed = $2 WHERE id = $3 RETURNING *', [title, completed, id]);
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Erreur lors de la mise à jour de la tâche', error);
        res.status(500).json({ error: 'Erreur lors de la mise à jour de la tâche' });
    }
});

app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params; 
    try {
        await client.query('DELETE FROM tasks WHERE id = $1', [id]);
        res.status(204).send(); 
    } catch (error) {
        console.error('Erreur lors de la suppression de la tâche', error);
        res.status(500).json({ error: 'Erreur lors de la suppression de la tâche' });
    }
});

app.listen(3000, () => {
    console.log('API en cours d\'exécution sur http://localhost:3000');
});
