import React, { useEffect, useState } from "react";
import axios from "axios";
import BackButton from "../../components/BackButton";
import Spinner from "../../components/Spinner";
import { useNavigate, useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import { useAuth0 } from "@auth0/auth0-react";

const DeleteRegistration = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();

  const { user, isAuthenticated, isLoading } = useAuth0();

  useEffect(() => {
    setLoading(true);
    console.log(user, isAuthenticated, isLoading);
    if (!isAuthenticated && !isLoading) navigate("/");
  }, []);

  const handleDeleteRegistration = () => {
    setLoading(true);
    axios
      .delete(`https://bharatham.onrender.com/registration/${id}/`)
      .then((response) => {
        const deletedParticipants = response.data.participants;
        const event = response.data.event;

        const updateParticipants = async () => {
          deletedParticipants.forEach(async (participant) => {
            if (event.category !== "Non-Counting") {
              // Get current participant data
              const participantResponse = await axios.get(
                `https://bharatham.onrender.com/participant/${participant._id}`
              );
              const currentParticipant = participantResponse.data;

              // Update counts based on event type
              if (event.category === "Literary") {
                currentParticipant.literary = Math.max(0, currentParticipant.literary - 1);
              } else if (event.participation === "Individual") {
                currentParticipant.individual = Math.max(0, currentParticipant.individual - 1);
              } else if (event.participation === "Group") {
                currentParticipant.group = Math.max(0, currentParticipant.group - 1);
              }

              // Update participant
              await axios.put(
                `https://bharatham.onrender.com/participant/${participant._id}`,
                currentParticipant
              );
            }
          });
        };

        updateParticipants();
        setLoading(false);
        enqueueSnackbar("Registration Deleted successfully", {
          variant: "success",
        });
        navigate("/admin");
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
      <h1>Delete Registration</h1>
      <div>
        <h3>Are You Sure You want to delete this registration?</h3>
        <button onClick={handleDeleteRegistration}>Yes, Delete it</button>
      </div>
    </div>
  );
};

export default DeleteRegistration;
