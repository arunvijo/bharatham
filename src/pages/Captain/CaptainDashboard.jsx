import React, { useState, useEffect } from "react";
import ParticipantTable from "../../components/participant/ParticipantTable";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useSnackbar } from "notistack";
import LogoutButton from "../LogoutButton";
import Spinner from "../../components/Spinner";
import EventCardList from "./EventCardList";
import RegistrationTable from "../../components/registration/RegistrationTable";
import CaptainRegistrationTable from "../../components/registration/CaptainRegistrationTable";

const CaptainDashboard = () => {
  const [house, setHouse] = useState("");
  const { user, isAuthenticated, isLoading } = useAuth0();
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showType, setShowType] = useState("table");
  const { enqueueSnackbar } = useSnackbar();

  const navigate = useNavigate();

  const handleDeleteRegistration = (e) => {
    const id = e.target.id;

    setLoading(true);
    axios
      .delete(`https://bharatham.onrender.com/registration/${id}`)
      .then((response) => {
        setLoading(false);
        console.log(response.data);

        setRegistrations((old) => old.filter((r) => r._id != id));
        
        enqueueSnackbar("Registration Deleted successfully", {
          variant: "success",
        });
      })
      .catch((error) => {
        setLoading(false);
        enqueueSnackbar("Error!", { variant: "error" });
        console.log(error);
        navigate('/')
      });
  };

  useEffect(() => {
    const fetchData = async () => {
      let house = '';
      try {
        if (!isAuthenticated && !isLoading) {
          navigate("/");
          return; // Exit early if not authenticated and not loading
        }

        const houseResponse = await axios.get(
          `https://bharatham.onrender.com/house/by-captain/${user.nickname}`
        );
        console.log(houseResponse.data.filter((d) => d.name != "Admin"))
        if (houseResponse.data) {
          house = houseResponse.data.filter((d) => d.name != "Admin")[0].name;
          console.log(house)
        } else {
          enqueueSnackbar("Invalid User", {
            variant: "error",
          });
          navigate('/')
        }

        const participantResponse = await axios.get(
          `https://bharatham.onrender.com/participant/by-house/${house}`
        );
        const participants = participantResponse.data.data;

        const eventResponse = await axios.get(`https://bharatham.onrender.com/event/`);
        const events = eventResponse.data.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/by-house/${house}`
        );
        const registrations = registrationResponse.data.data;

        setHouse(house);
        setParticipants(participants);
        setEvents(events);
        setRegistrations(registrations);
      } catch (error) {
        console.error(error);
        // Handle errors here (e.g., display error message)
      } finally {
        setLoading(false);
      }
    };

    if(user) fetchData();
  }, [user]);

  return (
    <div className="main-container">
      <div>
        <h1>Captain Dashboard</h1>
        <p>{user?.name}</p>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <>
          <LogoutButton />
          <h3>Events</h3>
          <EventCardList house={house} events={events} />
          <ParticipantTable participants={participants} />
          <CaptainRegistrationTable
            registrations={registrations}
            handleDeleteRegistration={handleDeleteRegistration}
          />
        </>
      )}
    </div>
  );
};

export default CaptainDashboard;
