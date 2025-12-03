import dash
from dash import dcc, html
import plotly.express as px
import pandas as pd
import numpy as np
from dash.dependencies import Input, Output
import random

# ------------------------------------------------------
#  CREATE FAKE SIMULATED DATA (Live Updating)
# ------------------------------------------------------

def generate_data():
    areas = [
        "Bus Stand", "College Road", "Main Market", 
        "Railway Station", "Navnath Nagar", 
        "Panchwati", "Gokul Nagar", "Old City"
    ]
    
    data = {
        "Area": areas,
        # 0–500 scale
        "Garbage Level": np.random.randint(20, 500, size=len(areas)),
        # PM2.5 values
        "Air Quality": np.random.randint(40, 300, size=len(areas)),
        # 0–100 traffic index
        "Traffic": np.random.randint(10, 100, size=len(areas))
    }
    return pd.DataFrame(data)


# ------------------------------------------------------
#  DASH APP INITIALIZATION
# ------------------------------------------------------

app = dash.Dash(__name__)
app.title = "Hyperlocal Community Radar"

# ------------------------------------------------------
#  APP LAYOUT
# ------------------------------------------------------

app.layout = html.Div([
    html.H1(
        "🌍 Hyperlocal Community Radar",
        style={"textAlign": "center", "color": "#2c3e50", "marginBottom": "10px"}
    ),

    html.H3("Real-time Community Monitoring Dashboard",
            style={"textAlign": "center", "color": "#7f8c8d"}),

    dcc.Interval(
        id='live-update',
        interval=3000,  # updates every 3 seconds
        n_intervals=0
    ),

    html.Br(),

    # Garbage Level Chart
    html.Div([
        html.H2("🗑 Garbage Hotspot Radar"),
        dcc.Graph(id="garbage-chart")
    ], style={"margin": "20px"}),

    # Air Quality Level Chart
    html.Div([
        html.H2("😷 Air Quality Radar (PM 2.5)"),
        dcc.Graph(id="air-chart")
    ], style={"margin": "20px"}),

    # Traffic Congestion Chart
    html.Div([
        html.H2("🚗 Traffic Congestion Radar"),
        dcc.Graph(id="traffic-chart")
    ], style={"margin": "20px"}),

    # Alerts Section
    html.Div([
        html.H2("⚠ Live Alerts"),
        html.Div(id="alert-box", style={
            "padding": "15px",
            "backgroundColor": "#f8d7da",
            "color": "#721c24",
            "borderRadius": "5px",
            "fontSize": "18px"
        })
    ], style={"margin": "20px"})
])


# ------------------------------------------------------
#  CALLBACKS FOR LIVE UPDATE
# ------------------------------------------------------

@app.callback(
    [
        Output("garbage-chart", "figure"),
        Output("air-chart", "figure"),
        Output("traffic-chart", "figure"),
        Output("alert-box", "children")
    ],
    [Input("live-update", "n_intervals")]
)
def update_dashboard(n):
    df = generate_data()

    # Garbage chart
    garbage_fig = px.bar(
        df,
        x="Area",
        y="Garbage Level",
        color="Garbage Level",
        color_continuous_scale="tempo",
        title="Garbage Level by Area"
    )

    # Air Quality chart
    air_fig = px.line(
        df,
        x="Area",
        y="Air Quality",
        markers=True,
        title="Air Quality (PM 2.5)"
    )

    # Traffic chart
    traffic_fig = px.bar(
        df,
        x="Area",
        y="Traffic",
        color="Traffic",
        color_continuous_scale="amp",
        title="Traffic Congestion Index"
    )

    # ALERT SYSTEM (simple logic)
    alerts = []
    for index, row in df.iterrows():
        if row["Garbage Level"] > 400:
            alerts.append(f"🗑 High Garbage at {row['Area']}")
        if row["Air Quality"] > 200:
            alerts.append(f"😷 Poor Air Quality at {row['Area']}")
        if row["Traffic"] > 80:
            alerts.append(f"🚗 Heavy Traffic at {row['Area']}")

    if len(alerts) == 0:
        alerts = ["✔ Everything is normal in the community!"]

    return garbage_fig, air_fig, traffic_fig, html.Ul([html.Li(i) for i in alerts])


# ------------------------------------------------------
#  RUN APP
# ------------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0")
