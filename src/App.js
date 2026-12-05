import React, { Component } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

import Navigation from "./Component/Navigation/Navigation";
import "./App.css";
import Logo from "./Component/Logo/Logo";
import ImageLinkForm from "./Component/ImageLinkForm/ImageLinkForm";
import Rank from "./Component/Rank/Rank";
import FaceRecognition from "./Component/FaceRecognition/FaceRecognition";
import Signin from "./Component/Signin/Signin";
import Register from "./Component/Register/Register";

const particlesOptions = {
  particles: {
    number: {
      value: 30,
    },
    color: {
      value: "#ffffff",
    },
    links: {
      enable: true,
      color: "#3CA9D1",
      distance: 150,
      opacity: 0.4,
      width: 1,
    },
    move: {
      enable: true,
      speed: 2,
    },
    opacity: {
      value: 0.5,
    },
    size: {
      value: { min: 1, max: 3 },
    },
  },
};
const initialState = {
  input: "",
  imageUrl: "",
  boxes: {},

  error: "",
  loading: false,
  route: "signin",
  isSignedIn: false,
  user: {
    id: "",
    name: "",
    email: "",
    entries: 0,
    joined: "",
  },
};

class App extends Component {
  constructor() {
    super();
    this.state = {
      ...initialState,
      user: { ...initialState.user },
    };
  }

  loadUser = (data) => {
    this.setState({
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        entries: data.entries,
        joined: data.joined,
      },
    });
  };

  onInputChange = (event) => {
    this.setState({ input: event.target.value });
  };

  onButtonSubmit = async () => {
    const imageUrl = this.state.input.trim();

    if (!imageUrl) {
      this.setState({ error: "Please enter an image URL." });
      return;
    }

    this.setState({
      imageUrl,
      error: "",
      loading: true,
      boxes: [],
    });

    try {
      const response = await fetch("http://localhost:3001/detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      console.log("Hugging Face result:", data);

      const boxes = this.calculateFaceLocation(data);

      this.setState({ boxes, loading: false });

      fetch("http://localhost:3001/image", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: this.state.user.id,
        }),
      })
        .then((response) => response.json())
        .then((count) => {
          this.setState({
            user: {
              ...this.state.user,
              entries: count,
            },
          });
        })
        .catch(console.log);
    } catch (error) {
      console.error("Detection error:", error);

      this.setState({
        error: "Image detection failed: " + error.message,
        loading: false,
      });
    }
  };

  onRouteChange = (route) => {
    if (route === "signout") {
      this.setState(initialState);
    } else if (route === "home") {
      this.setState({ isSignedIn: true });
    }
    this.setState({ route: route });
  };

  render() {
    const { isSignedIn, imageUrl, route, boxes } = this.state;
    return (
      <ParticlesProvider
        init={async (engine) => {
          await loadSlim(engine);
        }}
      >
        <div className="App">
          <Particles
            className="particles"
            id="tsparticles"
            options={particlesOptions}
          />

          <Navigation
            isSignedIn={isSignedIn}
            onRouteChange={this.onRouteChange}
          />
          {route === "home" ? (
            <div>
              <Logo />
              <Rank
                name={this.state.user.name}
                entries={this.state.user.entries}
              />
              <ImageLinkForm
                onInputChange={this.onInputChange}
                onButtonSubmit={this.onButtonSubmit}
              />

              <FaceRecognition boxes={boxes} imageUrl={imageUrl} />
            </div>
          ) : route === "signin" ? (
            <Signin
              onRouteChange={this.onRouteChange}
              loadUser={this.loadUser}
            />
          ) : (
            <Register
              loadUser={this.loadUser}
              onRouteChange={this.onRouteChange}
            />
          )}
        </div>
      </ParticlesProvider>
    );
  }
}

export default App;
