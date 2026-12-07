// Loads the sample data from the "MongoDB Data" folder into MongoDB.
//   npm run seed             adds the categories
//   npm run seed -- --movies adds the categories and the sample movies
// A collection that already has documents is left untouched.
require('dotenv').config();
const path = require('path');
const mongoose = require('mongoose');
const Category = require('./models/Category');
const Movie = require('./models/Movie');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/movieBlog';

const load = (file) =>
  require(path.join(__dirname, '..', 'MongoDB Data', file)).map(({ _id, __v, ...rest }) => ({
    ...rest,
    _id: new mongoose.Types.ObjectId(_id.$oid)
  }));

async function seed(Model, file, label) {
  const existing = await Model.countDocuments();
  if (existing > 0) {
    console.log(`${label}: already has ${existing} document(s), skipped`);
    return;
  }
  const result = await Model.insertMany(load(file));
  console.log(`${label}: added ${result.length}`);
}

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    await seed(Category, 'categories.json', 'Categories');
    if (process.argv.includes('--movies')) {
      await seed(Movie, 'movies.json', 'Movies');
    }
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
