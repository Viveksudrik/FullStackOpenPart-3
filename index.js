require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const Person = require('./models/person')

const app = express()

app.use(express.static('dist'))
app.use(cors())
app.use(express.json())

morgan.token('body', (req) => JSON.stringify(req.body))
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

// 3.13: Fetch all persons from database
app.get('/api/persons', (request, response, next) => {
    Person.find({})
        .then(persons => {
            console.log('fetched persons from DB:', persons.length)
            response.json(persons)
        })
        .catch(error => next(error))
})

// 3.14: Save new person to database
app.post('/api/persons', (request, response, next) => {
    const body = request.body

    console.log('POST /api/persons body:', body)

    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'content missing'
        })
    }

    const person = new Person({
        name: body.name,
        number: body.number,
    })

    person.save()
        .then(savedPerson => {
            console.log('saved person to DB:', savedPerson)
            response.json(savedPerson)
        })
        .catch(error => next(error))
})

// 3.18: GET single person from database
app.get('/api/persons/:id', (request, response, next) => {
    console.log('GET /api/persons/:id', request.params.id)
    Person.findById(request.params.id)
        .then(person => {
            if (person) {
                response.json(person)
            } else {
                response.status(404).json({ error: 'person not found' })
            }
        })
        .catch(error => next(error))
})

// 3.17: Update a person's phone number (PUT)
app.put('/api/persons/:id', (request, response, next) => {
    const { name, number } = request.body

    console.log('PUT /api/persons/:id', request.params.id, { name, number })

    Person.findByIdAndUpdate(
        request.params.id,
        { name, number },
        { new: true, runValidators: true, context: 'query' }
    )
        .then(updatedPerson => {
            if (updatedPerson) {
                console.log('updated person:', updatedPerson)
                response.json(updatedPerson)
            } else {
                response.status(404).json({ error: 'person not found' })
            }
        })
        .catch(error => next(error))
})

// 3.15: Delete a person from database
app.delete('/api/persons/:id', (request, response, next) => {
    console.log('DELETE /api/persons/:id', request.params.id)
    Person.findByIdAndDelete(request.params.id)
        .then(() => {
            response.status(204).end()
        })
        .catch(error => next(error))
})

// 3.18: Info route using database
app.get('/info', (request, response, next) => {
    Person.find({})
        .then(persons => {
            const count = persons.length
            const date = new Date()
            response.send(`<p>Phonebook has info for ${count} people</p><p>${date}</p>`)
        })
        .catch(error => next(error))
})

// 3.16: Error handler middleware (must be LAST, after all routes)
const errorHandler = (error, request, response, next) => {
    console.error('ERROR:', error.message)

    if (error.name === 'CastError') {
        // Invalid MongoDB ObjectId format
        return response.status(400).json({ error: 'malformatted id' })
    }

    if (error.name === 'ValidationError') {
        // 3.19 / 3.20: Mongoose schema validation failed
        return response.status(400).json({ error: error.message })
    }

    next(error)
}

app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
