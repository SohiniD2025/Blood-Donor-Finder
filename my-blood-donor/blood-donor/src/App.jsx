
import { useEffect, useState } from "react";
import "./App.css";

const bloodGroups = ["A+", "B+", "O+", "AB+", "O-"]; //creates an array of possible blood groups
function App() {

  // ================= STATES =================

  const [donors, setDonors] = useState([]); //initially empty arrray of donor objects and list
  const [loading, setLoading] = useState(true);//loads spinner

  const [selectedGroup, setSelectedGroup] = useState(""); //no filtering initially
  const [searchCity, setSearchCity] = useState(""); //stores city
  const [sortAvailableFirst, setSortAvailableFirst] = useState(false); //toggle to see availibiliity
  const [requestedIds, setRequestedIds] = useState([]); //stores requests

  // ================= FETCH DATA =================

  useEffect(() => { //to fetch component data only once

    async function fetchDonors() { //fetches data asynchronously

      setLoading(true);//shows spinner while data is being fetched

      try {

        const res = await fetch(
          "https://jsonplaceholder.typicode.com/users"
        ); //fetches data from API

        const data = await res.json(); //transforming into JS objects

        

        const newDonors = data.map((user) => ({
          id: user.id,
          name: user.name,
          city: user.address.city,
          bloodGroup:
            bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
          available: Math.random() > 0.3
        })); //loops through each API and creates donor object

        setDonors(newDonors); //re-renders UI

      } catch (error) {
        console.log("Error:", error);
      }

      setLoading(false);//hides loading spinner after loading is done
    }

    fetchDonors(); //executes the API call

  }, []);

  // ================= FILTER LOGIC =================

  const filteredDonors = donors
    .filter((donor) => {

      const matchGroup =
        selectedGroup === "" ||
        donor.bloodGroup === selectedGroup; //if none selected show empty or selected group

      const matchCity =
        donor.city
          .toLowerCase()
          .includes(searchCity.toLowerCase()); //search city

      return matchGroup && matchCity; 
    })
    .sort((a, b) => {
      if (!sortAvailableFirst) return 0; //if disabled, make no change
      return b.available - a.available; //available appear first
    });

  // ================= REQUEST HANDLER =================

  function handleRequest(id) { // triggered when request is sent

    if (requestedIds.includes(id)) return; //if already requested, do nothing

    setRequestedIds((prev) => [...prev, id]); //adds donor ID to request list
  }

  // ================= COUNTS =================

  const availableCount = donors.filter(
    (d) => d.available
  ).length; //counts number of donors available

  // ================= UI =================

  return (
    <div className="container">

      <h1 className="heading">🩸 Blood Donor Finder</h1>

      {/* ================= STATS ================= */}

      <div className="stats">

        <div className="stat-box">
          <h2>{donors.length}</h2>
          <p>Total Donors</p>
        </div>

        <div className="stat-box">
          <h2>{availableCount}</h2>
          <p>Available</p>
        </div>

        <div className="stat-box">
          <h2>{filteredDonors.length}</h2>
          <p>Matching</p>
        </div>

        <div className="stat-box">
          <h2>{requestedIds.length}</h2>
          <p>Requests</p>
        </div>

      </div>

      {/* ================= FILTERS ================= */}

      <div className="filter-box">

        <select
          className="select-box"
          value={selectedGroup}
          onChange={(e) =>
            setSelectedGroup(e.target.value)
          }
        > {/* blood group dropdown */}

          <option value="">All Groups</option>
          <option>A+</option>
          <option>B+</option>
          <option>O+</option>
          <option>AB+</option>
          <option>O-</option>
        </select>

        <input
          type="text"
          placeholder="Search by city..."
          className="search-input"
          value={searchCity}
          onChange={(e) =>
            setSearchCity(e.target.value)
          }
        />


        <button
          className="sort-btn"
          onClick={() =>
            setSortAvailableFirst(!sortAvailableFirst)
          }
        >
          {sortAvailableFirst
            ? "Normal Order"
            : "Available First"}
        </button>    {/* toggle button */}

      </div>

      {/* ================= LOADING ================= */}

      {loading && <div className="spinner"></div>}

      {/* ================= EMPTY ================= */}

      {!loading && filteredDonors.length === 0 && (
        <h3>No donors found ❌</h3>
      )}

      {/* ================= DONOR CARDS ================= */}

      <div className="card-container">

        {!loading &&
          filteredDonors.map((donor) => (

            <div className="card" key={donor.id}>

              <h3>{donor.name}</h3>

              <p>
                <b>Group:</b> {donor.bloodGroup}
              </p>

              <p>
                <b>City:</b> {donor.city}
              </p>

              <p>
                <b>Status:</b>{" "}
                {donor.available ? "Available" : "Not Available"}
              </p>

              <button
                className="request-btn"
                onClick={() => handleRequest(donor.id)}
                disabled={requestedIds.includes(donor.id)}
              >
                {requestedIds.includes(donor.id)
                  ? "Request Sent ✅"
                  : "Request Help"}
              </button>

            </div>

          ))}

      </div>

    </div>
  );
}

export default App;
