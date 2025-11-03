import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import BackButton from "../../components/BackButton";
import Spinner from "../../components/Spinner";
import { useAuth0 } from "@auth0/auth0-react";
import RegistrationTable from "../../components/registration/RegistrationTable";
import ScoreTable from "../../components/score/ScoreTable";

const ShowParticipant = () => {
  const [participant, setParticipant] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();

  const { user, isAuthenticated, isLoading } = useAuth0();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const participantResponse = await axios.get(
          `https://bharatham.onrender.com/participant/${id}`
        );
        const data = participantResponse.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/by-participant/${id}`
        );
        console.log(
          `https://bharatham.onrender.com/registration/by-participant/${id}`
        );
        const registrations = registrationResponse.data.data;

        const scoreResponse = await axios.get(
          `https://bharatham.onrender.com/score/by-participant/${id}`
        );
        console.log(
          `https://bharatham.onrender.com/score/by-participant/${id}`
        );
        const scores = scoreResponse.data.data;

        const eventResponse = await axios.get(
          `https://bharatham.onrender.com/event/`
        );
        console.log(`https://bharatham.onrender.com/event/`);
        const events = eventResponse.data.data;

        setParticipant(data);
        setEvents(events);
        setRegistrations(registrations);
        setScores(scores);

        // console.log("Count : ", count);

        console.log(data, scores, registrations.length);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  return (
    <div className="main-container">
      <BackButton destination="/admin" />
      <h1>Show Participants </h1>
      {loading ? (
        <Spinner />
      ) : (
        <div>
          <div>
            <span>Full Name : </span>
            <span>{participant.fullName}</span>
          </div>
          <div>
            <span>UID : </span>
            <span>{participant.uid}</span>
          </div>
          <div>
            <span>Branch : </span>
            <span>{participant.branch}</span>
          </div>
          <div>
            <span>Semester :</span>
            <span>{participant.semester}</span>
          </div>
          <div>
            <span>House : </span>
            <span>{participant.house}</span>
          </div>
          <div className="row">
            <div>
              <p>Individual Participation</p>
              <ul>
                <li>
                  Onstage : {participant?.individualParticipation?.onstage}
                </li>
                <li>
                  Offstage : {participant?.individualParticipation?.offstage}
                </li>
                <li>
                  Literary Onstage:{" "}
                  {participant?.individualParticipation?.onstageLiterary}
                </li>
                <li>
                  Literary Offstage:{" "}
                  {participant?.individualParticipation?.offstageLiterary}
                </li>
              </ul>
            </div>
            <div>
              <p>Team Participation</p>
              <ul>
                <li>Onstage : {participant?.groupParticipation?.onstage}</li>
                <li>Offstage : {participant?.groupParticipation?.offstage}</li>
                <li>
                  Literary Onstage:{" "}
                  {participant?.groupParticipation?.onstageLiterary}
                </li>
                <li>
                  Literary Offstage:{" "}
                  {participant?.groupParticipation?.offstageLiterary}
                </li>
              </ul>
            </div>
          </div>
          <strong>
            Total Score : {scores?.reduce((sum, curr) => sum + curr.points, 0)}
          </strong>
          <RegistrationTable registrations={registrations} />
          <ScoreTable scores={scores} />
        </div>
      )}
    </div>
  );
};

export default ShowParticipant;
