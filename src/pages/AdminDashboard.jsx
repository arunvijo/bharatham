import React, { useState, useEffect } from "react";
import axios from "axios";
import Spinner from "../components/Spinner";
import ParticipantTable from "../components/participant/ParticipantTable";
import EventTable from "../components/event/EventTable";
import { Link } from "react-router-dom";
import { AiOutlineEdit } from "react-icons/ai";
import { BsInfoCircle } from "react-icons/bs";
import { MdOutlineAddBox, MdOutlineDelete } from "react-icons/md";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import LogoutButton from "./LogoutButton";
import RegistrationTable from "../components/registration/RegistrationTable";
import ScoreTable from "../components/score/ScoreTable";
import { useSnackbar } from "notistack";
import AdminEventCardList from "../components/admin/AdminEventCardList";
import NegativeScoreTable from "../components/score/NegativeScoreTable";

const AdminDashboard = () => {
  const { user, isAuthenticated, isLoading, logout } = useAuth0();
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showType, setShowType] = useState("event");
  const { enqueueSnackbar } = useSnackbar();

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (!isAuthenticated && !isLoading) {
          navigate("/");
          return; // Exit early if not authenticated and not loading
        }

        const houseResponse = await axios.get(
          `https://bharatham.onrender.com/house/by-captain/${user.nickname}`
        );

        console.log(houseResponse.data[0]);
        if (houseResponse?.data.filter((d) => d.name == "Admin").length > 0) {
          const house = houseResponse.data[0].name;
        } else {
          enqueueSnackbar("Invalid User", {
            variant: "error",
          });
          console.log(houseResponse?.data[0]?.name);
          logout({ logoutParams: { returnTo: window.location.origin } });
          navigate("/");
        }

        const participantResponse = await axios.get(
          "https://bharatham.onrender.com/participant/"
        );
        const participants = participantResponse.data.data;

        const eventResponse = await axios.get(
          "https://bharatham.onrender.com/event/"
        );
        const events = eventResponse.data.data;

        const registrationResponse = await axios.get(
          "https://bharatham.onrender.com/registration/"
        );
        const registrations = registrationResponse.data.data;

        const scoreResponse = await axios.get(
          "https://bharatham.onrender.com/score/"
        );
        const scores = scoreResponse.data.data;

        setParticipants(participants);
        setEvents(events);
        setRegistrations(registrations);

        setScores(scores);
      } catch (error) {
        console.error(error);
        // Handle errors here (e.g., display error message)
      } finally {
        setLoading(false);
      }
    };
    if (isAuthenticated) fetchData();
  }, [isAuthenticated]); // Only re-run on changes to isAuthenticated

  const handleType = (e) => {
    setShowType(e.table);
    console.log(e.table, showType);
  };

  const updateParticipation = async () => {
    participants.forEach((p) => {
      p.individualParticipation.onstage = 0;
      p.individualParticipation.offstage = 0;
      p.individualParticipation.onstageLiterary = 0;
      p.individualParticipation.offstageLiterary = 0;
      p.groupParticipation.onstage = 0;
      p.groupParticipation.offstage = 0;
      p.groupParticipation.onstageLiterary = 0;
      p.groupParticipation.offstageLiterary = 0;
    });

    registrations.forEach((reg) => {
      reg.participants.forEach((p) => {
        const participantSelect = participants.filter(
          (par) => par.uid == p.uid
        )[0];
        // console.log(participantSelect, p, reg)
        const eventSelect = events.filter((e) => e.name == reg.event)[0];

        if (eventSelect.category != "Non-Counting") {
          if (eventSelect.participation == "Individual") {
            if (eventSelect.category == "Literary") {
              if (eventSelect.type == "Onstage")
                participantSelect.individualParticipation.onstageLiterary += 1;
              else if (eventSelect.type == "Offstage")
                participantSelect.individualParticipation.offstageLiterary += 1;
            } else {
              if (eventSelect.type == "Onstage")
                participantSelect.individualParticipation.onstage += 1;
              else if (eventSelect.type == "Offstage")
                participantSelect.individualParticipation.offstage += 1;
            }
          } else if (eventSelect.participation == "Group") {
            if (eventSelect.category == "Literary") {
              if (eventSelect.type == "Onstage")
                participantSelect.groupParticipation.onstageLiterary += 1;
              else if (eventSelect.type == "Offstage")
                participantSelect.groupParticipation.offstageLiterary += 1;
            } else {
              if (eventSelect.type == "Onstage")
                participantSelect.groupParticipation.onstage += 1;
              else if (eventSelect.type == "Offstage")
                participantSelect.groupParticipation.offstage += 1;
            }
          }
        }
        console.log("Computing Count");
      });
    });

    participants.forEach((p) => {
      axios
        .put(`https://bharatham.onrender.com/participant/${p._id}/`, p)
        .then((response) => {
          console.log("Updated Participant");
        })
        .catch((error) => {
          setLoading(false);
          // alert('An error happened. Please check console')
          // enqueueSnackbar("Error!", { variant: "error" });
          console.log(error);
        });
    });

    console.log("Updated");
  };

  return (
    <div className="main-container">
      <div>
        <h1>Admin Dashboard</h1>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="row">
            <LogoutButton />
            {/* <button onClick={updateParticipation}>Update</button> */}
          </div>
          <div className="row" style={{ marginBlock: 10 }}>
            <p>View</p>
            <button
              onClick={() => {
                console.log(showType);
                setShowType("event");
              }}
            >
              Event
            </button>
            <button
              onClick={() => {
                console.log(showType);
                setShowType("participant");
              }}
            >
              Participant
            </button>
            <button
              onClick={() => {
                console.log(showType);
                setShowType("registration");
              }}
            >
              Registration
            </button>
            <button
              onClick={() => {
                console.log(showType);
                setShowType("score");
              }}
            >
              Score
            </button> <button
              onClick={() => {
                console.log(showType);
                setShowType("negScore");
              }}
            >
              Negative Score
            </button>
          </div>
          {showType == "registration" && (
            <RegistrationTable registrations={registrations} admin={true} />
          )}
          {showType == "event" && <EventTable events={events} admin={true} />}
          {/* <AdminEventCardList events={events} /> */}
          {showType == "participant" && (
            <ParticipantTable participants={participants} admin={true} />
          )}
          {showType == "score" && <ScoreTable scores={scores} admin={true} />}
          {showType == "negScore" && <NegativeScoreTable scores={scores} admin={true} />}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
