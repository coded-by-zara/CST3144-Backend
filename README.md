SmartSteps – Backend

##Project Overview:

SmartSteps is an after-school lesson booking application developed for the CST3144 Full Stack Development coursework at Middlesex University.

The backend provides a REST API for retrieving lessons, searching and filtering lessons, managing orders and updating lesson availability.

##Technologies Used:

Node.js

Express.js

MongoDB Atlas

Native MongoDB Driver

dotenv

CORS

Git and GitHub

##Local Installation:

Clone the repository.

Run npm install to install dependencies.

Create a .env file using .env.example as a reference.

Configure the MongoDB connection string and database name.

Run npm start to launch the server.

The local server runs at http://localhost:3000 by default.


##API Endpoints:

Method: GET

Endpoint: /health

Description: Check server and database connectivity

Method: GET

Endpoint: /lessons

Description: Retrieve all lessons

Method: GET

Endpoint: /search?q=keyword

Description: Search lessons

Method: GET

Endpoint: /teachers

Description: Retrieve all teachers

Method: GET

Endpoint:/teachers/:id/lessons

Description: Retrieve lessons assigned to a teacher

Method: GET

Endpoint: /enrolment/:lessonid

Description: Retrieve the number of purchased spaces

Method: POST

Endpoint: /orders

Description: Create a customer order

Method: PUT

Endpoint: /lessons/:id

Description: Update lesson attributes

Description

GET

/health

Check server and database connectivity

GET

/lessons

Retrieve all lessons

GET

/search?q=keyword

Search lessons

GET

/teachers

Retrieve all teachers

GET

/teachers/:id/lessons

Retrieve lessons assigned to a teacher

GET

/enrolment/:lessonid

Retrieve the number of purchased spaces

POST

/orders

Create a customer order

PUT

/lessons/:id

Update lesson attributes

##Database Collections:

lessons: Stores lesson details, prices, available spaces, images and teacher IDs.

orders: Stores customer details, purchased lesson IDs, spaces and order dates.

teachers: Stores teacher IDs and names.

##Additional Features:

HTTP request logging middleware

Static image serving

Server-side input validation

Lesson availability validation

Teacher reference validation

Database connectivity monitoring

Optimised lesson images

##Security and Limitations:

Database credentials are stored in environment variables and excluded from version control.

This application is an educational prototype. Authentication and atomic booking transactions are not currently implemented.

##Deployment:

The backend is prepared for deployment on Render.

##Frontend Repository:

https://github.com/coded-by-zara/CST3144-Frontend