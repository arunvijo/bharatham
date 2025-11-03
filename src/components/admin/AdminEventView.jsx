import React, { useState, useEffect } from "react";
import RegistrationTable from "../registration/RegistrationTable";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import axios from "axios";
import { MdOutlineDelete } from "react-icons/md";
import BackButton from "../BackButton";
import CaptainRegistrationTable from "../registration/CaptainRegistrationTable";
import SearchableDropdown from "../SearchableDropdown";

const AdminEventView = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const [event, setEvent] = useState();
  const [participantData, setParticipantData] = useState("");
  const [participantList, setParticipantList] = useState([]);
  const [participants, setParticipants] = useState([]);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const participantResponse = await axios.get(
          `https://bharatham.onrender.com/participant/`
        );
        const participantList = participantResponse.data.data;

        const eventResponse = await axios.get(
          `https://bharatham.onrender.com/event/${id}`
        );
        const event = eventResponse.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/by-event/${id}`
        );
        const registrations = registrationResponse.data.data;
          
        setEvent(event);
        setParticipantList(participantList);
        setRegistrations(registrations);
        console.log(event?.teamLimit, registrations.length);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  const handleDeleteRegistration = (e) => {
    const id = e.target.id;

    setLoading(true);

    axios
      .get(`https://bharatham.onrender.com/registration/${id}`)
      .then((response) => {
        setLoading(false);
        console.log("Deleting : ", response.data.participants);
        const deletedParticipants = response.data.participants;

        const updateParticipants = async () => {
          deletedParticipants.forEach(async (participant) => {
            if (event.participation == "Individual") {
              if (event.category == "Literary") {
                if (event.type == "Onstage")
                  participant.individualParticipation.onstageLiterary -= 1;
                else if (event.type == "Offstage")
                  participant.individualParticipation.offstageLiterary -= 1;
              } else {
                if (event.type == "Onstage")
                  participant.individualParticipation.onstage -= 1;
                else if (event.type == "Offstage")
                  participant.individualParticipation.offstage -= 1;
              }
            } else if (event.participation == "Group") {
              if (event.category == "Literary") {
                if (event.type == "Onstage")
                  participant.groupParticipation.onstageLiterary -= 1;
                else if (event.type == "Offstage")
                  participant.groupParticipation.offstageLiterary -= 1;
              } else {
                if (event.type == "Onstage")
                  participant.groupParticipation.onstage -= 1;
                else if (event.type == "Offstage")
                  participant.groupParticipation.offstage -= 1;
              }
            }

            axios
              .put(
                `https://bharatham.onrender.com/participant/${participant._id}`,
                participant
              )
              .then((response) => {
                console.log(response);
              })
              .catch((error) => {
                setLoading(false);
                enqueueSnackbar("Error!", { variant: "error" });
                console.log(error);
              });
          });
        };

        updateParticipants();
        navigate(0);
      })
      .catch((error) => {
        setLoading(false);
        enqueueSnackbar("Error!", { variant: "error" });
        console.log(error);
      });

    axios
      .delete(`https://bharatham.onrender.com/registration/${id}`)
      .then((response) => {
        setLoading(false);
        console.log(response.data);

        setRegistrations((old) => old.filter((r) => r._id != id));

        enqueueSnackbar("Registration Deleted successfully", {
          variant: "success",
        });

        setParticipantData([]);
        setParticipants([]);
      })
      .catch((error) => {
        setLoading(false);
        enqueueSnackbar("Error!", { variant: "error" });
        console.log(error);
      });
  };

  return (
    <div className="main-container">
      <BackButton destination="/admin" />
      <h1>{event ? event.name : "View Event"}</h1>
      <p>
        {event?.participation} | {event?.type} | {event?.category}
      </p>
      <p>Max Team Registration : {event?.teamLimit}</p>
      <p>Min Members per Team : {event?.minIndividualLimit}</p>
      <p>Max Members per Team : {event?.maxIndividualLimit}</p>
      <CaptainRegistrationTable
        registrations={registrations}
        handleDeleteRegistration={handleDeleteRegistration}
      />
    </div>
  );
};

export default AdminEventView;
