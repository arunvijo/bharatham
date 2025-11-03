import React from "react";
import { Link } from "react-router-dom";

const EventCard = ({ event }) => {
  return (
    <Link to={`/captain/event/view/${event._id}`} className="event-card">
      <h3>{event.name}</h3>
      <p>{event.type} | {event.category}</p>
      <p>{event.participation}</p>
      <p>{new Date(event.date).toLocaleDateString("en-US")}</p>
    </Link>
  );
};

export default EventCard;
