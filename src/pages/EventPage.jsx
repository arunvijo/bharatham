import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { MdInfo, MdMenu } from "react-icons/md";

const EventPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(true);
  const { id } = useParams();
  const [event, setEvent] = useState();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventResponse = await axios.get(
          `https://bharatham.onrender.com/event/${id}`
        );
        const event = eventResponse.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/by-event/${id}/`
        );
        const registrations = registrationResponse.data.data;

        setEvent(eventResponse.data);
        setRegistrations(registrations);
        console.log(event, registrations);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleMenu = () => {
    console.log("Menu clicked", showMenu);
    setShowMenu((old) => !old);
  };

  return (
    <div className="event_page">
    <img
      className="image-bg"
      src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/wave-bg.png?alt=media&token=20d0fef8-3cef-485e-a65d-8047b1b77006"
    />
      {window.innerWidth < 750 && (
        <button className="btn-burger" onClick={handleMenu}>
          <MdMenu size={20} />
        </button>
      )}
      {!(window.innerWidth < 750 && showMenu) && (
        <header>
          {/* <img src="./images/logoC.png" alt="logo" /> */}
          <ul>
            <li>
              <Link to="/" className="active">
                Home
              </Link>
            </li>
            <li>
              <Link to="/events">Events</Link>
            </li>
            <li>
            <Link to="/scoreboard">Scoreboard</Link>
          </li>
          </ul>
        </header>
      )}

      <section className="landing">
        <div className="heading">
          <h1>{event?.name}</h1>
          <div className="venue">
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/location.png?alt=media&token=e2caf5a8-6515-4ffa-ada1-172dfc56e5fb"
              alt="location"
            />
            <h2>{event?.venue}</h2>
          </div>
        </div>
      </section>

      <section className="details">
        <button className="btn-outline">{event?.participation}</button>
        <button className="btn-outline">{event?.type}</button>
        <button className="btn-outline">{event?.category}</button>
        {/* <h2>Rules and Regulations</h2>
        <ul>
          <li>
            The contestants attempt to speak for one minute about a variety of
            possibly mundane and possibly bizarre topics. As they speak, there
            are three golden rules: No hesitation, No repetition, No deviation
          </li>
          <li>
            If any of the rules are broken, the other participants are allowed
            to challenge the speaker.
          </li>
          <li>
            If the challenge is deemed correct, the challenger receives a point.
            If it is deemed incorrect, the speaker gets a point.
          </li>
          <li>
            If a player challenges correctly, they take over the remaining time
            to finish the topic.
          </li>
          <li>
            If a player is able to talk for the entire minute without being
            challenged they are awarded an extra point.
          </li>
          <li>
            Points are awarded on how much of the minute a student is able to
            complete (they talk for 37 seconds, they get 37 points).
          </li>
          <li>Participant finishing last gets 50 points.</li>
          <li>Language for the competition shall be strictly adhered to.</li>
        </ul> */}

        <div className="container">
          {/* <div className="participant">
            <h3>Participants</h3>
            <div className="participant-list">
              {registrations?.sort().map((r) => (
                <p>
                  {r.house} - {r.participants.map((p) => `${p.fullName}  `)}
                </p>
              ))}
            </div>
          </div> */}
          <div className="house-list">
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/aryans.png?alt=media&token=32a1aee8-807b-4436-ae46-15c2543a3b03"
              alt="Aryans"
            />
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/mughals.png?alt=media&token=5fd07cff-78bb-47eb-a5a0-749338ab25b6"
              alt="Mughals"
            />
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/rajput.png?alt=media&token=b13f9cae-adab-4930-9660-a736507992a5"
              alt="Rajputs"
            />
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/spartans.png?alt=media&token=f347eeb2-7695-4c22-9bde-a388460ffb00"
              alt="Spartans"
            />
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/vikings.png?alt=media&token=2fc6437e-d0c0-4ed2-9941-7ebcd746a2f3"
              alt="Vikings"
            />
          </div>
        </div>
      </section>

      <section className="contact">
        <div className="container">
          <div>
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/logoC.png?alt=media&token=7c8370aa-4295-462c-9b07-a1160ebaf632"
              alt="logo"
            />
          </div>
          <div>
            <h1>Contact Us</h1>
            <p>rajagiribharatham23@gmail.com</p>
            <p>4th, 5th, 6th April 2024</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EventPage;
