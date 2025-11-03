import React, { useState, useEffect } from "react";
import axios from "axios";
import BackButton from "../../components/BackButton";
import Spinner from "../../components/Spinner";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import { useAuth0 } from "@auth0/auth0-react";
import { MdOutlineAddBox, MdOutlineDelete } from "react-icons/md";
import SearchableDropdown from "../../components/SearchableDropdown";

const CreateRegisration = () => {
  const [event, setEvent] = useState("");
  const [events, setEvents] = useState([]);
  const [house, setHouse] = useState("");
  const [houses, setHouses] = useState([]);
  const [participantData, setParticipantData] = useState("");
  const [participants, setParticipants] = useState([]);
  const [participantList, setParticipantList] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user, isAuthenticated, isLoading } = useAuth0();

  useEffect(() => {
    // console.log(user, isAuthenticated, isLoading);
    if (!isAuthenticated && !isLoading) navigate("/");

    const fetchData = async () => {
      try {
        const houseResponse = await axios.get(
          `https://bharatham.onrender.com/house/`
        );
        const houses = houseResponse.data.data;

        const participantResponse = await axios.get(
          `https://bharatham.onrender.com/participant/`
        );
        const participantList = participantResponse.data.data;

        const eventResponse = await axios.get(
          `https://bharatham.onrender.com/event/`
        );
        const events = eventResponse.data.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/`
        );
        const registrations = registrationResponse.data.data;

        setHouses(houses);
        setEvents(events);
        setParticipantList(participantList);
        setRegistrations(registrations);
        setLoading(false);
        // console.log(events.length, registrations.length);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  const handleAddParticipants = () => {
    if (participantData) {
      let flag = false;
      participants.forEach((participant) => {
        if (participant.uid == participantData) flag = true;
      });

      if (flag == false) {
        const pObj = participantList.filter((p) => p.uid == participantData)[0];
        // console.log(participantData, pObj);
        setParticipants((old) => [...old, pObj]);
      }
      setParticipantData("");
    }
  };

  const handleDeleteParticipants = (e) => {
    const uid = e.target.id;
    setParticipants(
      participants.filter((participant) => {
        return participant.uid != uid;
      })
    );
  };

  const handleSaveRegistration = () => {
    const data = {
      event,
      house,
      participants,
    };

    if (participants.length == 0) {
      enqueueSnackbar("No participant selected", {
        variant: "error",
      });
      return;
    }

    if (participants.length < event.minIndividualLimit) {
      enqueueSnackbar("Add more participants", {
        variant: "error",
      });
      return;
    }

    let flag = true;
    participants.forEach((p) => {
      if (event.category != "Non-Counting") {
        if (event.participation == "Individual") {
          if (event.category == "Literary") {
            if (event.type == "Onstage")
              p.individualParticipation.onstageLiterary += 1;
            else if (event.type == "Offstage")
              p.individualParticipation.offstageLiterary += 1;
          } else {
            if (event.type == "Onstage") p.individualParticipation.onstage += 1;
            else if (event.type == "Offstage")
              p.individualParticipation.offstage += 1;
          }
        } else if (event.participation == "Group") {
          if (event.category == "Literary") {
            if (event.type == "Onstage")
              p.groupParticipation.onstageLiterary += 1;
            else if (event.type == "Offstage")
              p.groupParticipation.offstageLiterary += 1;
          } else {
            if (event.type == "Onstage") p.groupParticipation.onstage += 1;
            else if (event.type == "Offstage")
              p.groupParticipation.offstage += 1;
          }
        }
      }
    });
    // console.log(
    //   p.individualParticipation.onstage > 5,
    //   p.individualParticipation.offstage > 3,
    //   p.individualParticipation.onstageLiterary > 5,
    //   p.individualParticipation.offstageLiterary > 3,
    //   p.groupParticipation.offstageLiterary > 1,
    //   p.groupParticipation.onstageLiterary > 3,
    //   p.groupParticipation.offstage > 1,
    //   p.groupParticipation.onstage > 3,
    //   p.individualParticipation.onstageLiterary +
    //     p.individualParticipation.offstageLiterary +
    //     p.groupParticipation.onstageLiterary +
    //     p.groupParticipation.offstageLiterary >
    //     8
    // );
    //   if (
    //     p.individualParticipation.onstage > 5 ||
    //     p.individualParticipation.offstage > 3 ||
    //     p.individualParticipation.onstageLiterary > 5 ||
    //     p.individualParticipation.offstageLiterary > 4 ||
    //     p.groupParticipation.offstageLiterary > 1 ||
    //     p.groupParticipation.onstageLiterary > 3 ||
    //     p.groupParticipation.offstage > 1 ||
    //     p.groupParticipation.onstage > 3 ||
    //     p.individualParticipation.onstageLiterary +
    //       p.individualParticipation.offstageLiterary +
    //       p.groupParticipation.onstageLiterary +
    //       p.groupParticipation.offstageLiterary >
    //       8
    //   )
    //     flag = false;
    // });

    // if (!flag) {
    //   enqueueSnackbar("Participant has reached limit", {
    //     variant: "error",
    //   });
    //   setParticipantData([]);
    //   setParticipants([]);
    //   return;
    // }

    setLoading(true);
    // console.log(data);
    axios
      .post("https://bharatham.onrender.com/registration/", data)
      .then((response) => {
        setLoading(false);
        // console.log(response.data);
        setRegistrations((old) => [...old, response.data]);

        enqueueSnackbar("Registration Created successfully", {
          variant: "success",
        });

        const updateParticipants = async () => {
          participants.forEach(async (participant) => {
            axios
              .put(
                `https://bharatham.onrender.com/participant/${participant._id}`,
                participant
              )
              .then((response) => {
                // console.log(response);
              })
              .catch((error) => {
                setLoading(false);
                enqueueSnackbar("Error!", { variant: "error" });
                // console.log(error);
              });
          });
        };

        updateParticipants();

        setParticipantData([]);
        setParticipants([]);
      })
      .catch((error) => {
        setLoading(false);
        enqueueSnackbar("Error!", { variant: "error" });
        // console.log(error);
      });
  };

  return (
    <div className="main-container">
      <BackButton destination="/admin" />
      <h1>Create Registration</h1>

      <hr />

      <p>House : </p>
      <select
        name="house"
        id="house"
        value={house}
        onChange={(e) => setHouse(e.target.value)}
      >
        <option value="">{""}</option>
        {houses
          ?.filter((h) => h.name != "Admin")
          .map((h) => (
            <option value={h.name}>{h.name}</option>
          ))}
      </select>

      <p>Event : </p>
      <select
        name="event"
        id="event"
        value={event}
        onChange={(e) => setEvent(e.target.value)}
      >
        <option value="">{""}</option>
        {events?.map((e) => (
          <option value={e.name}>{e.name}</option>
        ))}
      </select>

      <p>Added Participants : </p>
      <div className="pill-container">
        {participants.map((participant) => (
          <button
            id={participant.uid}
            className="btn-pill"
            onClick={handleDeleteParticipants}
            key={`p${participant.uid}`}
          >
            {participant.uid} | {participant.fullName}
            <MdOutlineDelete />
          </button>
        ))}
      </div>
      <div className="sub-group">
        <div className="row" style={{ gap: "20px" }}>
          <SearchableDropdown
            options={participantList.filter((registration) =>
              registration.house.toLowerCase().includes(house.toLowerCase())
            )}
            label="Participant"
            id="participant"
            selectedVal={participantData}
            handleChange={(val) => setParticipantData(val)}
          />
          <button className="btn-outline" onClick={handleAddParticipants}>
            + Participant
          </button>
        </div>
      </div>

      <button onClick={handleSaveRegistration}>Create</button>
    </div>
  );
};
export default CreateRegisration;
