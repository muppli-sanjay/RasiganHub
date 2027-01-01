<p align="center">
  <img src="public/img/rasiganhub-logo.png" alt="RasiganHub" height="140" />
</p>

<h1 align="center">RasiganHub</h1>
<p align="center"><em>Discover. Watch. Review.</em></p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" />
  <img alt="EJS" src="https://img.shields.io/badge/Templates-EJS-B4CA65?logo=ejs&logoColor=black" />
  <img alt="Bootstrap" src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white" />
</p>

## Live Demo

**[Open RasiganHub](https://rasiganhub-app.up.railway.app)**

RasiganHub (the Movie Blog) is a full-stack movie blog built for film lovers. Browse movies by category, search by title, discover a random movie, submit movies with poster images, and update or delete entries. Each movie page includes a live hit counter. The responsive layout works on both phones and desktops.

*Rasigan* is a Tamil word for a fan or true enthusiast, and *Hub* is the one place where it all meets.

## Screenshots

### Home and movie discovery

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/home.png" alt="RasiganHub home page" width="100%" /><br /><sub><b>Home page</b></sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/latest-movies.png" alt="Latest movies" width="100%" /><br /><sub><b>Latest movies</b></sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/random-movie.png" alt="Random movie discovery" width="100%" /><br /><sub><b>Discover a random movie</b></sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/search.png" alt="Movie search results" width="100%" /><br /><sub><b>Search movies</b></sub></td>
  </tr>
</table>

### Categories and movie details

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/categories.png" alt="Movie categories" width="100%" /><br /><sub><b>Browse categories</b></sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/category-movies.png" alt="Movies in a selected category" width="100%" /><br /><sub><b>Movies by category</b></sub></td>
  </tr>
  <tr>
    <td width="100%" align="center" colspan="2"><img src="docs/screenshots/movie-details.png" alt="Movie details page with hit counter" width="100%" /><br /><sub><b>Movie details and view counter</b></sub></td>
  </tr>
</table>

### Submit a movie

<table>
  <tr>
    <td width="100%" align="center"><img src="docs/screenshots/submit-movie.png" alt="Submit a movie form" width="100%" /><br /><sub><b>Submit a movie with its poster and details</b></sub></td>
  </tr>
</table>

### About and contact

<table>
  <tr>
    <td width="70%" align="center"><img src="docs/screenshots/about-desktop.png" alt="About page on desktop" width="100%" /><br /><sub><b>About page — Desktop</b></sub></td>
    <td width="30%" align="center"><img src="docs/screenshots/about-mobile.jpeg" alt="About page on a phone" width="100%" /><br /><sub><b>About page — Mobile</b></sub></td>
  </tr>
  <tr>
    <td width="100%" align="center" colspan="2"><img src="docs/screenshots/contact.png" alt="RasiganHub contact page" width="100%" /><br /><sub><b>Contact page</b></sub></td>
  </tr>
</table>


## Architecture

### Application architecture

![Request flow inside the Express application](docs/architecture/application-architecture.png)

A request passes through the middleware and Express routes to the movie controller. Movie page views also go through the view counter. The controller reads and writes MongoDB through Mongoose models and renders the EJS views.

### Deployment architecture

![RasiganHub on Railway with MongoDB Atlas and Backblaze B2](docs/architecture/deployment-architecture.png)

The app runs on Railway, data lives in MongoDB Atlas, and posters are stored in a private Backblaze B2 bucket. Pages link to posters with temporary signed URLs, so browsers download them directly from B2.

## Features

- **Browse by category:** Action, Comedy, Drama, Romance, Sci-Fi and Thriller, each with its own page
- **Search:** full-text search over movie names and descriptions, powered by a MongoDB text index
- **Explore:** a latest-movies page and a random-movie button
- **Submit a movie:** name, synopsis, cast, category and a poster image upload
- **Update and delete:** edit or remove an existing movie
- **Hit counter:** every movie page view is counted, and the count can be fetched from a small JSON endpoint
- **About and Contact pages:** logo, name meaning, authors, tech stack, features and contact cards
- **Flash messages:** clear success and error messages after submitting a movie
- **UI:** responsive Bootstrap 5 layout with Bootstrap Icons

## Tech stack

| Layer | Technology |
| --- | --- |
| Server | Node.js, Express.js |
| Views | EJS with express-ejs-layouts |
| Styling | Bootstrap 5, Bootstrap Icons, custom CSS (Rubik font) |
| Database | MongoDB with Mongoose |
| Media | Local `public/uploads` in development, private Backblaze B2 bucket in production |
| Middleware | express-session, connect-flash, express-fileupload, method-override, cookie-parser |
| Dev tools | nodemon |

## Project structure

```
Movie-Blog/
├── app.js                   Express app: middleware, MongoDB connection, routes
├── package.json
├── railway.json             Railway start command, health check and restart policy
├── .env.example             environment variables to copy into .env
├── MongoDB Data/            sample categories.json and movies.json to import
├── server/
│   ├── controllers/         movieController.js (pages, search, CRUD, about, contact)
│   ├── middleware/          increasehits.js (hit counter)
│   ├── models/              Movie.js, Category.js
│   ├── seed.js              loads the sample data (npm run seed)
│   ├── routes/              movieRoutes.js, updateMovieRoutes.js
│   └── utils/               fileSizeFormatter.js, storage.js (local or Backblaze B2 posters)
├── views/
│   ├── layouts/main.ejs     header (logo + nav), footer, shared scripts
│   ├── index.ejs, categories.ejs, movie.ejs, search.ejs, submit-movie.ejs,
│   ├── updateMovie.ejs, explore-latest.ejs, explore-random.ejs,
│   └── about.ejs, contact.ejs
├── public/
│   ├── css/styles.css       site styles, logo and About page styles
│   ├── js/script.js         client-side behaviour
│   ├── img/                 logo, favicon, category images
│   └── uploads/             uploaded movie posters
└── docs/
    ├── architecture/        architecture diagrams
    └── screenshots/         images used in this README
```

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org) 20 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running locally on the default port (`27017`). Install the [MongoDB Database Tools](https://www.mongodb.com/try/download/database-tools) only if you plan to use `mongoimport`.

**1. Clone the repository**

```bash
git clone https://github.com/muppli-sanjay/RasiganHub.git
cd RasiganHub
```

**2. Install dependencies**

```bash
npm install
```

**3. Load the sample data** (optional, adds the six categories)

```bash
npm run seed               # categories only
npm run seed -- --movies   # categories and the sample movies
```

> The sample movies point to poster files such as `inception.jpg` that are not included in this repository, so their posters show as broken images. Submit your own movies through the form, which saves the poster for you.

**4. Start the server**

```bash
npm run dev        # restarts automatically when you edit a file
# or: npm start    # plain node, as used in production
```

Open http://localhost:5000 and start exploring.

### Environment variables

Copy `.env.example` to `.env` (on Windows: `copy .env.example .env`). Every variable is optional for local development.

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/movieBlog` |
| `SESSION_SECRET` | secret used to sign session cookies | a built-in value (change it in production) |
| `PORT` | port to listen on (Railway sets it for you) | `5000` |
| `NODE_ENV` | set to `production` on the live server for secure session cookies | not set |
| `B2_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET`, `B2_ENDPOINT` | Backblaze B2 storage for posters. Leave blank to store posters in `public/uploads` | blank |

## Deployment

RasiganHub is a single Express app that renders its pages on the server, so the whole thing runs as one web service. The database and the poster files live in separate services.

| Part | Service |
| --- | --- |
| App (server and pages) | [Railway](https://railway.com) service |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) free cluster |
| Poster images | [Backblaze B2](https://www.backblaze.com/cloud-storage) private bucket |

### Deploy on Railway

1. Create a Railway project from the GitHub repository. `railway.json` supplies the start command and the `/health` check.
2. Add these service variables: `NODE_ENV=production`, `MONGO_URI`, `SESSION_SECRET`, `B2_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET` and `B2_ENDPOINT`.
3. In MongoDB Atlas, allow connections from Railway under Network Access.
4. Generate a public domain in the service's networking settings.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Home page |
| GET | `/categories`, `/categories/:id` | All categories, and movies in one category |
| GET | `/movie/:id` | Movie page (also counts a hit) |
| GET | `/explore-latest`, `/explore-random` | Latest and random movies |
| POST | `/search` | Search movies |
| GET, POST | `/submit-movie` | Submit a movie with a poster |
| PUT | `/movies/update/:id` | Update a movie |
| DELETE | `/movie/:id` | Delete a movie |
| GET | `/api/movie/:id/hitcount` | Current hit count as JSON |
| GET | `/media/*` | Poster from the private B2 bucket (redirects to a signed URL, kept for older links) |
| GET | `/about`, `/contact` | About and Contact pages |

## License

This project is released under the [MIT License](LICENSE).
