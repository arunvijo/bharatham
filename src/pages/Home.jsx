import React, { useEffect, useState } from "react";
import LoginButton from "./LoginButton";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import "../main.css";
import Countdown from "react-countdown";
import LogoutButton from "./LogoutButton";
import Chart from "chart.js/auto";
import axios from "axios";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { MdInfo, MdMenu } from "react-icons/md";
import ScrollReveal from "scrollreveal";

const Home = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState([]);
  const [showMenu, setShowMenu] = useState(true);
  const [ranking, setRanking] = useState({
    labels: ["Spartans", "Mughals", "Vikings", "Rajputs", "Aryans"],
    datasets: [
      {
        label: "Scoreboard",
        data: [0, 0, 0, 0, 0],
        backgroundColor: [
          "rgba(236,129,121,0.8)",
          "rgba(252,155,9,0.8)",
          "rgba(95,213,170,0.8)",
          "rgba(83,199,223,0.8)",
          "rgba(255,216,76,0.8)",
        ],
        borderColor: [
          "rgba(236,129,121,1)",
          "rgba(252,155,9,1)",
          "rgba(95,213,170,1)",
          "rgba(83,199,223,1)",
          "rgba(255,216,76,1)",
        ],
        borderWidth: 1,
      },
    ],
  });
  const navigate = useNavigate();

  useEffect(() => {
    console.log(user, isAuthenticated, isLoading);
    if (!isAuthenticated && !isLoading) navigate("/");
    setLoading(true);
    const fetchData = async () => {
      try {
        const scoreResponse = await axios.get(
          `https://bharatham.onrender.com/score/`
        );
        const scores = scoreResponse.data.data;

        setScores(scores);
        console.log(scores);

        scores.forEach((score) => {
          if (score.house == "Mughals")
            ranking.datasets[0].data[1] += score.points;
          else if (score.house == "Spartans")
            ranking.datasets[0].data[0] += score.points;
          else if (score.house == "Vikings")
            ranking.datasets[0].data[2] += score.points;
          else if (score.house == "Rajputs")
            ranking.datasets[0].data[3] += score.points;
          else if (score.house == "Aryans")
            ranking.datasets[0].data[4] += score.points;
        });

        const ctx = document
          .getElementById("scoreboard-chart")
          .getContext("2d");

        Chart.defaults.color = "#FFF";
        Chart.register(ChartDataLabels);
        const scoreboardChart = new Chart(ctx, {
          type: "bar",
          data: ranking,
          options: {
            scales: {
              yAxes: [
                {
                  ticks: {
                    beginAtZero: true,
                  },
                },
              ],
            },
            plugins: {
              // title: {
              //     display: true,
              //     text: 'Scoreboard',
              //     color: 'white',
              //     font: {
              //         weight: 'bold',
              //         size: 20
              //     }
              // },
              legend: {
                display: false,
              },
              datalabels: {
                // Position of the labels
                // (start, end, center, etc.)
                anchor: "center",
                // Alignment of the labels
                // (start, end, center, etc.)
                align: "end",
                // Color of the labels
                color: "white",
                font: {
                  weight: "bold",
                },
                formatter: function (value, context) {
                  // Display the actual data value
                  return value;
                },
              },
            },
          },
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    ScrollReveal({
      origin: "top",
      distance: "100px",
      duration: 2000,
      reset: true,
    }).reveal(".logo", { delay: 300 });
  }, []);

  const renderer = ({ days, hours, minutes, seconds, completed }) => {
    if (completed) {
      // Render a complete state
      return <h3 className="live-text">We are LIVE!</h3>;
    } else {
      // Render a countdown
      return (
        <div id="countdown">
          {/* <div>
            <div className="value" id="days">
              {days}
            </div>
            <div className="desc">Days</div>
          </div>
          <div>:</div> */}
          <div>
            <div className="value" id="hours">
              {hours}
            </div>
            <div className="desc">Hours</div>
          </div>
          <div>:</div>
          <div>
            <div className="value" id="minutes">
              {minutes}
            </div>
            <div className="desc">Minutes</div>
          </div>
          <div>:</div>
          <div>
            <div className="value" id="seconds">
              {seconds}
            </div>
            <div className="desc">Seconds</div>
          </div>
        </div>
      );
    }
  };

  const handleMenu = () => {
    console.log("Menu clicked", showMenu);
    setShowMenu((old) => !old);
  };

  return (
    <>
      {window.innerWidth < 750 && (
        <button className="btn-burger" onClick={handleMenu}>
          <MdMenu size={20} />
        </button>
      )}
      {!(window.innerWidth < 750 && showMenu) && (
        <header>
          <ul>
            <li>
              <a href="#" className="active">
                Home
              </a>
            </li>
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#houses">Houses</a>
            </li>
            <li>
              <Link to="/events">Events</Link>
            </li>
            {/* <li>
              <Link to="/scoreboard">Scoreboard</Link>
            </li> */}
            <li>
              <a href="#">Gallery</a>
            </li>
            <li>
            <Link to="scoreboard">Scoreboard</Link>
          </li>
            {isAuthenticated && (
              <li>
                <Link to="admin">Admin</Link>
              </li>
            )}
            {isAuthenticated && (
              <li>
                <Link to="captain">Captain</Link>
              </li>
            )}
            {isAuthenticated && (
              <li>
                <LogoutButton />
              </li>
            )}
            {!isAuthenticated && <LoginButton />}
          </ul>
        </header>
      )}

      <section
        className="landing"
        style={{
          backgroundImage:
            "url(https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/wave-bg.png?alt=media&token=20d0fef8-3cef-485e-a65d-8047b1b77006)",
        }}
      >
        <div className="logo">
          <img
            src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/logo.png?alt=media&token=fe4dd559-7505-45e7-bbd1-d55c958d38dc"
            alt="Bharatham-Logo"
          />
        </div>

        <div className="timer">
          <img
            src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/wave.png?alt=media&token=e55a9738-5462-4a54-b582-0bf689444dca"
            alt=""
          />
          <Countdown date={new Date("2024-04-04T14:35:00")} renderer={renderer} />
          
          {/* <Countdown date={new Date("2024-04-04 ")} renderer={renderer} /> */}
        </div>
      </section>

      <section className="about" id="about">
        <div className="container">
          <div>
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/about.png?alt=media&token=f101bd89-4d37-46c9-9b7a-d36e42800369"
              alt="about"
            />
          </div>
          <div>
            <h1>
              About
              <br />
              Bharatham
            </h1>
            <p style={{textTransform: "none"}}>
              Bharatham is the annual cultural festival of Rajagiri School of
              Engineering and Technology where students compete in a variety of
              events as part of their respective houses: Mughals, Rajputs,
              Spartans, Vikings, and Aryans. The festival showcases the talents
              of the students in music, dance, theater, and various other
              cultural events.
            </p>
          </div>
        </div>
      </section>

      <section className="houses" id="houses">
        <div>
          <h1>The Houses</h1>
          <img
            className="housesLogo"
            src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/houses.png?alt=media&token=d0bacbc8-7b98-48b1-a1ea-9e092058d7b3"
            alt="houses"
          />
          <img
            className="housesMobile"
            src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/houseMobile.svg?alt=media&token=62cb7fee-5339-4846-a36c-aea42bafe2cf"
            alt="houses"
          />
        </div>
      </section>

      <section className="events" id="events">
        <div className="types">
          <Link to="/events">
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/music.png?alt=media&token=4eed7b0c-cc72-4de6-a1cb-bc57fe8f70e3"
              alt="music"
            />
          </Link>
          <Link to="/events">
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/team.png?alt=media&token=eeab4f92-8380-466f-8c96-140b4106fd42"
              alt="team"
            />
          </Link>
          <Link to="/events">
            <img
              src="https://firebasestorage.googleapis.com/v0/b/bharatham-8f3b2.appspot.com/o/individual.png?alt=media&token=1a1d73b1-dbe8-4875-ae24-14df206a9ef5"
              alt="individual"
            />
          </Link>
        </div>
        
        <div className="scoreboard">
          <h1>Scoreboard</h1>
          <canvas id="scoreboard-chart" />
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
            <p>rsetbharatham24@gmail.com</p>
            <p>4th, 5th, 6th April 2024</p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
