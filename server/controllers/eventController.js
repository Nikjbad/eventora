const mongoose = require("mongoose");
const events = require("../models/eventScema");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all events
const getAllEvents = async (req, res) => {
  try {
    const filters = {};
    if (req.query.category) {
      filters.category = req.query.category;
    }
    if (req.query.ticketPrice !== undefined && req.query.ticketPrice !== "") {
      filters.ticketPrice = Number(req.query.ticketPrice);
    }
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filters.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { location: regex },
      ];
    }
    const allEvents = await events.find(filters).sort({ date: 1 });
    res.status(200).json(allEvents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const findEventById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }
  try {
    const event = await events.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new event
const createEvent = async (req, res) => {
  const {
    name,
    title,
    description,
    date,
    location,
    category,
    totalSeats,
    ticketPrice,
    imageUrl,
    image,
  } = req.body;
  const eventName = (name || title || "").trim();
  const resolvedImageUrl = (imageUrl || image || "").trim();
  const parsedSeats = Number(totalSeats);
  const parsedPrice = Number(ticketPrice);
  const parsedDate = new Date(date);

  if (
    !eventName ||
    !description ||
    !date ||
    Number.isNaN(parsedDate.getTime()) ||
    !location ||
    !category ||
    Number.isNaN(parsedSeats) ||
    parsedSeats <= 0 ||
    Number.isNaN(parsedPrice) ||
    parsedPrice < 0
  ) {
    return res.status(400).json({ message: "All required event fields must be valid" });
  }

  try {
    const newEvent = await events.create({
      name: eventName,
      description,
      date,
      location,
      category,
      totalSeats: parsedSeats,
      availableSeats: parsedSeats,
      ticketPrice: parsedPrice,
      imageUrl: resolvedImageUrl,
      createdBy: req.user?._id,
    });
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateEvent = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }
  const {
    name,
    title,
    description,
    date,
    location,
    category,
    totalSeats,
    ticketPrice,
    imageUrl,
    image,
  } = req.body;
  const updates = {};
  if (name !== undefined || title !== undefined) updates.name = name ?? title;
  if (description !== undefined) updates.description = description;
  if (date !== undefined) updates.date = date;
  if (location !== undefined) updates.location = location;
  if (category !== undefined) updates.category = category;
  if (totalSeats !== undefined) updates.totalSeats = Number(totalSeats);
  if (ticketPrice !== undefined) updates.ticketPrice = Number(ticketPrice);
  if (imageUrl !== undefined || image !== undefined) updates.imageUrl = imageUrl ?? image;

  try {
    const updatedEvent = await events.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updatedEvent) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json(updatedEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }
  try {
    const deletedEvent = await events.findByIdAndDelete(req.params.id);
    if (!deletedEvent) {
      return res.status(404).json({ message: "Event not found" });
    }   
    res.status(200).json({ message: "Event deleted successfully" });
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
};

module.exports = {
  getAllEvents,
  findEventById,
  createEvent,
  updateEvent,
  deleteEvent
};