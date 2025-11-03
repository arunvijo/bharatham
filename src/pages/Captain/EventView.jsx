import React, { useState, useEffect } from "react";
import RegistrationTable from "../../components/registration/RegistrationTable";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import axios from "axios";
import { MdOutlineDelete } from "react-icons/md";
import BackButton from "../../components/BackButton";
import CaptainRegistrationTable from "../../components/registration/CaptainRegistrationTable";
import SearchableDropdown from "../../components/SearchableDropdown";

const EventView = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const [registrations, setRegistrations] = useState([]);
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const [house, setHouse] = useState("Rajputs");
  const [event, setEvent] = useState();
  const [participantData, setParticipantData] = useState("");
  const [participantList, setParticipantList] = useState([]);
  const [participants, setParticipants] = useState([]);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const houseResponse = await axios.get(
          `https://bharatham.onrender.com/house/by-captain/${user.nickname}`
        );
        const house = houseResponse.data[0].name;
        setHouse(house);

        const participantResponse = await axios.get(
          `https://bharatham.onrender.com/participant/by-house/${house}`
        );
        const participantList = participantResponse.data.data;

        const eventResponse = await axios.get(
          `https://bharatham.onrender.com/event/${id}`
        );
        const event = eventResponse.data;

        const registrationResponse = await axios.get(
          `https://bharatham.onrender.com/registration/by-house-event/${id}/${house}`
        );
        const registrations = registrationResponse.data.data;
        const now = Date.now();
        const date = new Date(eventResponse.data.date);
        console.log(eventResponse.data, date, now, date > now);
        setActive(date > now);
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

  const handleAddParticipants = () => {
    if (participantData) {
      let flag = false;
      participants.forEach((participant) => {
        if (participant.uid == participantData) flag = true;
      });

      if (flag == false) {
        const pObj = participantList.filter((p) => p.uid == participantData)[0];
        console.log(participantData, pObj);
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
      event: event.name,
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
      
      if (
        p.individualParticipation.onstage > 5 ||
        p.individualParticipation.offstage > 3 ||
        p.individualParticipation.onstageLiterary > 5 ||
        p.individualParticipation.offstageLiterary > 4 ||
        p.groupParticipation.offstageLiterary > 1 ||
        p.groupParticipation.onstageLiterary > 3 || 
        p.groupParticipation.offstage > 1 ||
        p.groupParticipation.onstage > 3 ||
        p.individualParticipation.onstageLiterary +
          p.individualParticipation.offstageLiterary +
          p.groupParticipation.onstageLiterary +
          p.groupParticipation.offstageLiterary >
          8
      )
        flag = false;
    });

    if (!flag) {
      enqueueSnackbar("Participant has reached limit", {
        variant: "error",
      });
      setParticipantData([]);
      setParticipants([]);
      return;
    }

    setLoading(true);
    console.log(data);
    axios
      .post("https://bharatham.onrender.com/registration/", data)
      .then((response) => {
        setLoading(false);
        console.log(response.data);
        setRegistrations((old) => [...old, response.data]);

        enqueueSnackbar("Registration Created successfully", {
          variant: "success",
        });

        const updateParticipants = async () => {
          participants.forEach(async (participant) => {
            // if (event.category != "Non-Counting") {
            //   if (event.participation == "Individual") {
            //     if (event.category == "Literary") {
            //       if (event.type == "Onstage")
            //         participant.individualParticipation.onstageLiterary += 1;
            //       else if (event.type == "Offstage")
            //         participant.individualParticipation.offstageLiterary += 1;
            //     } else {
            //       if (event.type == "Onstage")
            //         participant.individualParticipation.onstage += 1;
            //       else if (event.type == "Offstage")
            //         participant.individualParticipation.offstage += 1;
            //     }
            //   } else if (event.participation == "Group") {
            //     if (event.category == "Literary") {
            //       if (event.type == "Onstage")
            //         participant.groupParticipation.onstageLiterary += 1;
            //       else if (event.type == "Offstage")
            //         participant.groupParticipation.offstageLiterary += 1;
            //     } else {
            //       if (event.type == "Onstage")
            //         participant.groupParticipation.onstage += 1;
            //       else if (event.type == "Offstage")
            //         participant.groupParticipation.offstage += 1;
            //     }
            //   }
            // }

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

        setParticipantData([]);
        setParticipants([]);
      })
      .catch((error) => {
        setLoading(false);
        enqueueSnackbar("Error!", { variant: "error" });
        console.log(error);
      });
  };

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
            if (event.category != "Non-Counting") {
              if (event.participation == "Individual") {
                if (event.category == "Literary") {
                  if (event.type == "Onstage")
                    participant.individualParticipation.onstageLiterary =
                      Math.max(
                        0,
                        participant.individualParticipation.onstageLiterary - 1
                      );
                  else if (event.type == "Offstage")
                    participant.individualParticipation.offstageLiterary =
                      Math.max(
                        0,
                        participant.individualParticipation.offstageLiterary - 1
                      );
                } else {
                  if (event.type == "Onstage")
                    participant.individualParticipation.onstage = Math.max(
                      0,
                      participant.individualParticipation.onstage - 1
                    );
                  else if (event.type == "Offstage")
                    participant.individualParticipation.offstage = Math.max(
                      0,
                      participant.individualParticipation.offstage - 1
                    );
                }
              } else if (event.participation == "Group") {
                if (event.category == "Literary") {
                  if (event.type == "Onstage")
                    participant.groupParticipation.onstageLiterary = Math.max(
                      0,
                      participant.groupParticipation.onstageLiterary - 1
                    );
                  else if (event.type == "Offstage")
                    participant.groupParticipation.offstageLiterary = Math.max(
                      0,
                      participant.groupParticipation.offstageLiterary - 1
                    );
                } else {
                  if (event.type == "Onstage")
                    participant.groupParticipation.onstage = Math.max(
                      0,
                      participant.groupParticipation.onstage - 1
                    );
                  else if (event.type == "Offstage")
                    participant.groupParticipation.offstage = Math.max(
                      0,
                      participant.groupParticipation.offstage - 1
                    );
                }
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
      <BackButton destination="/captain" />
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
      <hr />
      {event?.teamLimit > registrations?.length && active && (
        <div>
          <div>
            <h3>Register Participants</h3>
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
            {participants?.length < event?.maxIndividualLimit && (
              <div className="sub-group">
                {/* <select
                  name="participant"
                  value={participantData}
                  onChange={(e) => setParticipantData(e.target.value)}
                  id="participant"
                >
                  <option value=""></option>
                  {participantList?.length > 0 &&
                    participantList.map((participant) => (
                      <option key={participant.uid} value={participant.uid}>
                        {participant.uid} | {participant.fullName}
                      </option>
                    ))}
                </select> */}
                <div className="row" style={{ gap: "20px" }}>
                  <SearchableDropdown
                    options={participantList?.length > 0 && participantList}
                    label="Participant"
                    id="participant"
                    selectedVal={participantData}
                    handleChange={(val) => setParticipantData(val)}
                  />
                  <button
                    className="btn-outline"
                    onClick={handleAddParticipants}
                  >
                    + Participant
                  </button>
                </div>
              </div>
            )}
          </div>
          <button onClick={handleSaveRegistration}>Create</button>
        </div>
      )}
    </div>
  );
};

export default EventView;
