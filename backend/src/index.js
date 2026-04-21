require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/database");

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`PetroTrack API running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
  });
};

start();
