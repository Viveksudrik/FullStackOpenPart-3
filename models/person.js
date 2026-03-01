const mongoose = require('mongoose')

const url = process.env.MONGODB_URI

mongoose.set('strictQuery', false)

mongoose.connect(url)
    .then(() => console.log('connected to MongoDB'))
    .catch(error => console.error('error connecting to MongoDB:', error.message))

// 3.20: Custom phone number validator
const validatePhone = (number) => {
    // Must match: 2-3 digits, dash, then more digits (total >= 8 chars)
    return /^\d{2,3}-\d+$/.test(number) && number.length >= 8
}

const personSchema = new mongoose.Schema({
    name: {
        type: String,
        // 3.19: Name must be at least 3 characters
        minlength: [3, 'Name must be at least 3 characters long'],
        required: [true, 'Name is required'],
    },
    number: {
        type: String,
        required: [true, 'Number is required'],
        // 3.20: Custom validator for phone format
        validate: {
            validator: validatePhone,
            message: 'Phone number must be at least 8 characters, formed of two parts separated by -, first part 2-3 digits (e.g. 09-1234556 or 040-22334455)',
        },
    },
})

personSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
    }
})

module.exports = mongoose.model('Person', personSchema)
