"use client";

import { useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import { Card, CardHeader, CardTitle } from "react-bootstrap";
import { 
  Sun, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react";

// Types
type WeatherCondition = "sunny" | "rainy" | "cloudy" | "windy" | "stormy";
type CropType = "wheat" | "corn" | "soybean" | "tomato" | null;
type CropStage = "seed" | "sprout" | "growing" | "ready" | "wilted";

interface WeatherData {
  condition: WeatherCondition;
  temperature: number;
  precipitation: number;
  humidity: number;
  windSpeed: number;
  forecast: {
    day: string;
    condition: WeatherCondition;
    temperature: number;
  }[];
}

interface Crop {
  type: CropType;
  stage: CropStage;
  waterLevel: number;
  growthProgress: number;
  health: number; // 0-100
}

interface Resources {
  water: number;
  seeds: {
    wheat: number;
    corn: number;
    soybean: number;
    tomato: number;
  };
  fertilizer: number;
}

// Constants
const WEATHER_CONDITIONS: WeatherCondition[] = ["sunny", "rainy", "cloudy", "windy", "stormy"];
const CROP_TYPES: CropType[] = ["wheat", "corn", "soybean", "tomato"];
const FARM_SIZE = 12; // 3x4 grid
const CROP_INFO = {
  wheat: { water: 30, fertilizer: 20, time: 5 },
  corn: { water: 50, fertilizer: 30, time: 7 },
  soybean: { water: 40, fertilizer: 25, time: 6 },
  tomato: { water: 60, fertilizer: 40, time: 8 }
};

const NASAWeatherFarmGame = () => {
  // Game state
  const [weather, setWeather] = useState<WeatherData>({
    condition: "sunny",
    temperature: 72,
    precipitation: 0,
    humidity: 45,
    windSpeed: 5,
    forecast: [
      { day: "Mon", condition: "sunny", temperature: 75 },
      { day: "Tue", condition: "cloudy", temperature: 68 },
      { day: "Wed", condition: "rainy", temperature: 65 },
      { day: "Thu", condition: "sunny", temperature: 78 },
      { day: "Fri", condition: "windy", temperature: 70 }
    ]
  });
  
  const [resources, setResources] = useState<Resources>({
    water: 150,
    seeds: {
      wheat: 8,
      corn: 5,
      soybean: 4,
      tomato: 3,
    },
    fertilizer: 20
  });
  
  const [farm, setFarm] = useState<Crop[]>(Array(FARM_SIZE).fill({
    type: null,
    stage: "seed",
    waterLevel: 50,
    growthProgress: 0,
    health: 100
  }));
  
  const [selectedCrop, setSelectedCrop] = useState<CropType>(null);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [gameMessage, setGameMessage] = useState<string>("Welcome to NASA Farm Indicator! Use weather data to optimize your farm.");
  const [dayCount, setDayCount] = useState<number>(1);
  const [season, setSeason] = useState<"spring" | "summer" | "fall" | "winter">("spring");
  const [gameLog, setGameLog] = useState<string[]>([]);

  // Generate random weather
  const generateWeather = (): WeatherData => {
    const condition = WEATHER_CONDITIONS[Math.floor(Math.random() * WEATHER_CONDITIONS.length)];
    let temperature = 70;
    let precipitation = 0;
    let humidity = 40;
    let windSpeed = 5;
    
    switch(condition) {
      case "sunny":
        temperature = 75 + Math.floor(Math.random() * 15);
        precipitation = 0;
        humidity = 30 + Math.floor(Math.random() * 20);
        windSpeed = 3 + Math.floor(Math.random() * 5);
        break;
      case "rainy":
        temperature = 60 + Math.floor(Math.random() * 15);
        precipitation = 30 + Math.floor(Math.random() * 50);
        humidity = 70 + Math.floor(Math.random() * 25);
        windSpeed = 8 + Math.floor(Math.random() * 10);
        break;
      case "cloudy":
        temperature = 65 + Math.floor(Math.random() * 15);
        precipitation = 5 + Math.floor(Math.random() * 15);
        humidity = 50 + Math.floor(Math.random() * 30);
        windSpeed = 5 + Math.floor(Math.random() * 8);
        break;
      case "windy":
        temperature = 68 + Math.floor(Math.random() * 18);
        precipitation = 0;
        humidity = 40 + Math.floor(Math.random() * 20);
        windSpeed = 15 + Math.floor(Math.random() * 15);
        break;
      case "stormy":
        temperature = 55 + Math.floor(Math.random() * 15);
        precipitation = 50 + Math.floor(Math.random() * 40);
        humidity = 85 + Math.floor(Math.random() * 15);
        windSpeed = 20 + Math.floor(Math.random() * 20);
        break;
    }
    
    // Generate forecast
    const forecast = [];
    for (let i = 0; i < 5; i++) {
      const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const day = dayNames[(dayCount + i) % 7];
      const forecastCondition = WEATHER_CONDITIONS[Math.floor(Math.random() * WEATHER_CONDITIONS.length)];
      let forecastTemp = temperature + Math.floor(Math.random() * 10) - 5;
      
      forecast.push({
        day,
        condition: forecastCondition,
        temperature: forecastTemp
      });
    }
    
    return { condition, temperature, precipitation, humidity, windSpeed, forecast };
  };

  // Update weather periodically
  useEffect(() => {
    const weatherInterval = setInterval(() => {
      const newWeather = generateWeather();
      setWeather(newWeather);
      
      // Apply weather effects to crops
      setFarm(prevFarm => {
        return prevFarm.map(crop => {
          if (crop.type === null) return crop;
          
          let newWaterLevel = crop.waterLevel;
          let newGrowthProgress = crop.growthProgress;
          let newHealth = crop.health;
          let newStage = crop.stage;
          
          // Weather effects
          switch(newWeather.condition) {
            case "rainy":
              newWaterLevel = Math.min(100, crop.waterLevel + newWeather.precipitation/3);
              newGrowthProgress += 2;
              break;
            case "stormy":
              newWaterLevel = Math.min(100, crop.waterLevel + newWeather.precipitation/2);
              newGrowthProgress += 1;
              newHealth = Math.max(0, crop.health - 10);
              break;
            case "sunny":
              newWaterLevel = Math.max(0, crop.waterLevel - 8);
              newGrowthProgress += 1;
              if (newWaterLevel < 20) newHealth = Math.max(0, crop.health - 5);
              break;
            case "windy":
              newGrowthProgress = Math.max(0, crop.growthProgress - 1);
              newHealth = Math.max(0, crop.health - 3);
              break;
            case "cloudy":
              newGrowthProgress += 0.5;
              break;
          }
          
          // Seasonal effects
          if (season === "summer") {
            newWaterLevel = Math.max(0, newWaterLevel - 3);
          } else if (season === "winter") {
            newGrowthProgress = Math.max(0, newGrowthProgress - 2);
          }
          
          // Growth stages
          if (newGrowthProgress >= 100 && newStage !== "ready") {
            newStage = "ready";
          } else if (newGrowthProgress >= 75 && newStage === "growing") {
            newStage = "ready";
          } else if (newGrowthProgress >= 50 && newStage === "sprout") {
            newStage = "growing";
          } else if (newGrowthProgress >= 25 && newStage === "seed") {
            newStage = "sprout";
          }
          
          // Health effects
          if (newHealth <= 20 && newStage !== "wilted") {
            newStage = "wilted";
          }
          
          return {
            ...crop,
            waterLevel: newWaterLevel,
            growthProgress: Math.min(100, newGrowthProgress),
            health: newHealth,
            stage: newStage
          };
        });
      });
      
      // Add to game log
      setGameLog(prev => [
        `Day ${dayCount}: Weather changed to ${newWeather.condition}`,
        ...prev.slice(0, 4)
      ]);
    }, 15000); // Update weather every 15 seconds
    
    return () => clearInterval(weatherInterval);
  }, [dayCount, season]);

  // Advance day
  const advanceDay = () => {
    setDayCount(prev => prev + 1);
    
    // Change season every 10 days
    if (dayCount % 10 === 0) {
      const seasons: ("spring" | "summer" | "fall" | "winter")[] = ["spring", "summer", "fall", "winter"];
      const currentSeasonIndex = seasons.indexOf(season);
      setSeason(seasons[(currentSeasonIndex + 1) % 4]);
    }
    
    // Add to game log
    setGameLog(prev => [
      `Day ${dayCount + 1} begins`,
      ...prev.slice(0, 4)
    ]);
  };

  // Plant a crop
  const plantCrop = (index: number) => {
    if (selectedCrop === null) {
      setGameMessage("Please select a crop type first!");
      return;
    }
    
    if (farm[index].type !== null) {
      setGameMessage("This plot is already occupied!");
      return;
    }
    
    if (resources.seeds[selectedCrop] <= 0) {
      setGameMessage(`You don't have any ${selectedCrop} seeds left!`);
      return;
    }
    
    const newFarm = [...farm];
    newFarm[index] = {
      type: selectedCrop,
      stage: "seed",
      waterLevel: 50,
      growthProgress: 0,
      health: 100
    };
    
    setFarm(newFarm);
    setSelectedTile(index);
    
    setResources(prev => ({
      ...prev,
      seeds: {
        ...prev.seeds,
        [selectedCrop]: prev.seeds[selectedCrop] - 1
      }
    }));
    
    setGameMessage(`Planted ${selectedCrop} in plot ${index + 1}!`);
    
    // Add to game log
    setGameLog(prev => [
      `Planted ${selectedCrop} in plot ${index + 1}`,
      ...prev.slice(0, 4)
    ]);
  };

  // Water a crop
  const waterCrop = (index: number) => {
    if (farm[index].type === null) {
      setGameMessage("No crop to water here!");
      return;
    }
    
    if (resources.water <= 0) {
      setGameMessage("Not enough water!");
      return;
    }
    
    const newFarm = [...farm];
    newFarm[index] = {
      ...newFarm[index],
      waterLevel: Math.min(100, newFarm[index].waterLevel + 25)
    };
    
    setFarm(newFarm);
    setSelectedTile(index);
    
    setResources(prev => ({
      ...prev,
      water: prev.water - 15
    }));
    
    setGameMessage(`Watered the ${farm[index].type} in plot ${index + 1}!`);
    
    // Add to game log
    setGameLog(prev => [
      `Watered ${farm[index].type} in plot ${index + 1}`,
      ...prev.slice(0, 4)
    ]);
  };

  // Fertilize a crop
  const fertilizeCrop = (index: number) => {
    if (farm[index].type === null) {
      setGameMessage("No crop to fertilize here!");
      return;
    }
    
    if (resources.fertilizer <= 0) {
      setGameMessage("Not enough fertilizer!");
      return;
    }
    
    const newFarm = [...farm];
    newFarm[index] = {
      ...newFarm[index],
      growthProgress: Math.min(100, newFarm[index].growthProgress + 15),
      health: Math.min(100, newFarm[index].health + 10)
    };
    
    setFarm(newFarm);
    setSelectedTile(index);
    
    setResources(prev => ({
      ...prev,
      fertilizer: prev.fertilizer - 1
    }));
    
    setGameMessage(`Fertilized the ${farm[index].type} in plot ${index + 1}!`);
    
    // Add to game log
    setGameLog(prev => [
      `Fertilized ${farm[index].type} in plot ${index + 1}`,
      ...prev.slice(0, 4)
    ]);
  };

  // Harvest a crop
  const harvestCrop = (index: number) => {
    if (farm[index].type === null) {
      setGameMessage("Nothing to harvest here!");
      return;
    }
    
    if (farm[index].stage !== "ready") {
      setGameMessage(`This ${farm[index].type} isn't ready for harvest yet!`);
      return;
    }
    
    const cropType = farm[index].type;
    const newFarm = [...farm];
    newFarm[index] = {
      type: null,
      stage: "seed",
      waterLevel: 50,
      growthProgress: 0,
      health: 100
    };
    
    setFarm(newFarm);
    setSelectedTile(null);
    
    // Reward resources based on crop health
    const healthBonus = Math.floor(newFarm[index].health / 10);
    const waterReward = 20 + healthBonus;
    const seedReward = 2 + Math.floor(healthBonus / 3);
    const fertilizerReward = 1 + Math.floor(healthBonus / 5);
    
    setResources(prev => ({
      ...prev,
      water: prev.water + waterReward,
      fertilizer: prev.fertilizer + fertilizerReward,
      seeds: {
        ...prev.seeds,
        [cropType]: prev.seeds[cropType] + seedReward
      }
    }));
    
    setGameMessage(`Harvested ${cropType}! Gained ${waterReward} water, ${seedReward} seeds, and ${fertilizerReward} fertilizer.`);
    
    // Add to game log
    setGameLog(prev => [
      `Harvested ${cropType} from plot ${index + 1}`,
      ...prev.slice(0, 4)
    ]);
  };

  // Get weather icon
  const getWeatherIcon = (condition: WeatherCondition) => {
    switch(condition) {
      case "sunny": return <Sun className="text-yellow-500" />;
      case "rainy": return <CloudRain className="text-blue-500" />;
      case "cloudy": return <CloudRain className="text-gray-500" />;
      case "windy": return <Wind className="text-gray-400" />;
      case "stormy": return <AlertTriangle className="text-red-500" />;
      default: return <Sun />;
    }
  };

  // Get crop color based on stage
  const getCropColor = (stage: CropStage, health: number) => {
    if (health < 30) return "bg-red-300";
    
    switch(stage) {
      case "seed": return "bg-gray-300";
      case "sprout": return "bg-green-200";
      case "growing": return "bg-green-400";
      case "ready": return "bg-green-600";
      case "wilted": return "bg-red-400";
      default: return "bg-gray-200";
    }
  };

  // Get season color
  const getSeasonColor = () => {
    switch(season) {
      case "spring": return "text-green-600";
      case "summer": return "text-yellow-600";
      case "fall": return "text-orange-600";
      case "winter": return "text-blue-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-7xl mx-auto">
        <header className="text-center py-6">
          <h1 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center gap-2">
            <Sun className="text-yellow-500" />
            NASA Farm Indicator Game
            <CloudRain className="text-blue-500" />
          </h1>
          <p className="text-gray-600 mt-2">Use NASA weather data to optimize your farm management</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Weather Panel */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getWeatherIcon(weather.condition)}
                <span>Current Weather</span>
              </CardTitle>
            </CardHeader>
            <Card.Body>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Condition:</span>
                  <span className="capitalize font-semibold">{weather.condition}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium flex items-center gap-1">
                    <Thermometer className="w-4 h-4" /> Temperature:
                  </span>
                  <span>{weather.temperature}°F</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium flex items-center gap-1">
                    <Droplets className="w-4 h-4" /> Precipitation:
                  </span>
                  <span>{weather.precipitation}mm</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Humidity:</span>
                  <span>{weather.humidity}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium flex items-center gap-1">
                    <Wind className="w-4 h-4" /> Wind Speed:
                  </span>
                  <span>{weather.windSpeed} mph</span>
                </div>
                
                <div className="pt-2">
                  <h3 className="font-bold text-lg mb-2 flex items-center gap-1">
                    <Calendar className="w-5 h-5" /> Season: 
                    <span className={`ml-2 capitalize ${getSeasonColor()}`}>{season}</span>
                  </h3>
                  <div className="text-sm">
                    {season === "spring" && "Optimal planting season"}
                    {season === "summer" && "High growth but increased water needs"}
                    {season === "fall" && "Harvest time"}
                    {season === "winter" && "Crops grow slowly"}
                  </div>
                </div>
                
                <div className="pt-4">
                  <h3 className="font-bold mb-2">Weather Effects:</h3>
                  <ul className="text-sm space-y-1">
                    {weather.condition === "rainy" && (
                      <li className="flex items-center gap-2">
                        <Droplets className="text-blue-500 h-4 w-4" />
                        <span>Rain increases soil moisture</span>
                      </li>
                    )}
                    {weather.condition === "sunny" && (
                      <li className="flex items-center gap-2">
                        <Sun className="text-yellow-500 h-4 w-4" />
                        <span>Sun helps crops grow but dries soil</span>
                      </li>
                    )}
                    {weather.condition === "windy" && (
                      <li className="flex items-center gap-2">
                        <Wind className="text-gray-500 h-4 w-4" />
                        <span>Strong winds may slow growth</span>
                      </li>
                    )}
                    {weather.condition === "stormy" && (
                      <li className="flex items-center gap-2">
                        <AlertTriangle className="text-red-500 h-4 w-4" />
                        <span>Storms can damage crops</span>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Farm Grid */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Your Farm</CardTitle>
            </CardHeader>
            <Card.Body>
              <div className="mb-4 p-3 bg-green-100 rounded-lg">
                <p className="text-center font-medium">{gameMessage}</p>
              </div>
              
              <div className="grid grid-cols-4 gap-3 mb-6">
                {farm.map((crop, index) => (
                  <div 
                    key={index} 
                    className={`border-2 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all
                      ${selectedTile === index ? 'border-green-500 bg-green-50' : 'border-gray-200'}
                      ${crop.type ? 'bg-green-50' : 'bg-amber-50'}`}
                    onClick={() => setSelectedTile(index)}
                  >
                    <div className="text-center mb-2">
                      <div className="font-medium text-sm">
                        Plot {index + 1}
                      </div>
                      {crop.type ? (
                        <div className="text-xs capitalize flex items-center justify-center gap-1">
                          {crop.type}
                          {crop.stage === "ready" && <CheckCircle className="w-3 h-3 text-green-600" />}
                          {crop.stage === "wilted" && <XCircle className="w-3 h-3 text-red-600" />}
                        </div>
                      ) : (
                        <div className="text-xs text-gray-500">Empty</div>
                      )}
                    </div>
                    
                    <div className="relative w-14 h-14 mb-2">
                      {crop.type ? (
                        <div className={`w-full h-full rounded-full flex items-center justify-center ${getCropColor(crop.stage, crop.health)}`}>
                          {crop.stage === "wilted" ? (
                            <span className="text-red-800">!</span>
                          ) : (
                            <span className="text-green-800">🌱</span>
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-full border-2 border-dashed border-amber-300 rounded-xl flex items-center justify-center">
                          <span className="text-amber-400 text-xl">+</span>
                        </div>
                      )}
                      
                      {selectedTile === index && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    
                    {crop.type && (
                      <div className="w-full">
                        <div className="text-xs text-gray-500 mb-1">
                          Growth: {Math.round(crop.growthProgress)}%
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-green-600 h-1.5 rounded-full" 
                            style={{ width: `${crop.growthProgress}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1 flex justify-between">
                          <span>Water: {Math.round(crop.waterLevel)}%</span>
                          <span>Health: {Math.round(crop.health)}%</span>
                        </div>
                        <div className="flex gap-1 mt-1">
                          <div className="w-full bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-blue-500 h-1 rounded-full" 
                              style={{ width: `${crop.waterLevel}%` }}
                            ></div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-red-500 h-1 rounded-full" 
                              style={{ width: `${crop.health}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="flex flex-wrap gap-2 justify-center">
                <Button 
                  onClick={() => plantCrop(selectedTile ?? 0)}
                  disabled={selectedTile === null}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Plant Crop
                </Button>
                <Button 
                  onClick={() => waterCrop(selectedTile ?? 0)}
                  disabled={selectedTile === null}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Water Crop
                </Button>
                <Button 
                  onClick={() => fertilizeCrop(selectedTile ?? 0)}
                  disabled={selectedTile === null}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  Fertilize
                </Button>
                <Button 
                  onClick={() => harvestCrop(selectedTile ?? 0)}
                  disabled={selectedTile === null}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Harvest Crop
                </Button>
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Resources Panel */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Resources</CardTitle>
            </CardHeader>
            <Card.Body>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Droplets className="text-blue-500" />
                    <span>Water</span>
                  </div>
                  <span className="font-bold">{resources.water} units</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Sun className="text-amber-500" />
                    <span>Fertilizer</span>
                  </div>
                  <span className="font-bold">{resources.fertilizer} units</span>
                </div>
                
                <div className="pt-2">
                  <h3 className="font-bold mb-2">Seeds:</h3>
                  <div className="space-y-2">
                    {CROP_TYPES.map(crop => (
                      <div 
                        key={crop} 
                        className={`flex items-center justify-between p-2 rounded cursor-pointer transition-all
                          ${selectedCrop === crop ? 'bg-green-100 border border-green-300' : 'bg-gray-50'}`}
                        onClick={() => setSelectedCrop(crop)}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-green-500"></div>
                          <span className="capitalize">{crop}</span>
                        </div>
                        <span className="font-medium">{resources.seeds[crop]}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4">
                  <h3 className="font-bold mb-2">Actions:</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setResources(prev => ({
                          ...prev,
                          water: Math.min(300, prev.water + 30)
                        }));
                        setGameMessage("Collected 30 units of water!");
                        setGameLog(prev => [
                          "Collected 30 units of water",
                          ...prev.slice(0, 4)
                        ]);
                      }}
                      className="bg-blue-500 hover:bg-blue-600 text-xs h-8"
                    >
                      Collect Water
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        const cropType = CROP_TYPES[Math.floor(Math.random() * CROP_TYPES.length)];
                        setResources(prev => ({
                          ...prev,
                          seeds: {
                            ...prev.seeds,
                            [cropType]: prev.seeds[cropType] + 2
                          }
                        }));
                        setGameMessage(`Found 2 ${cropType} seeds!`);
                        setGameLog(prev => [
                          `Found 2 ${cropType} seeds`,
                          ...prev.slice(0, 4)
                        ]);
                      }}
                      className="bg-green-500 hover:bg-green-600 text-xs h-8"
                    >
                      Find Seeds
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setResources(prev => ({
                          ...prev,
                          fertilizer: Math.min(50, prev.fertilizer + 3)
                        }));
                        setGameMessage("Found 3 units of fertilizer!");
                        setGameLog(prev => [
                          "Found 3 units of fertilizer",
                          ...prev.slice(0, 4)
                        ]);
                      }}
                      className="bg-amber-500 hover:bg-amber-600 text-xs h-8"
                    >
                      Find Fertilizer
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={advanceDay}
                      className="bg-purple-500 hover:bg-purple-600 text-xs h-8"
                    >
                      Advance Day
                    </Button>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Weather Forecast */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>5-Day Forecast</CardTitle>
            </CardHeader>
            <Card.Body>
              <div className="space-y-3">
                {weather.forecast.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="font-medium w-8">{day.day}</span>
                      {getWeatherIcon(day.condition)}
                      <span className="capitalize">{day.condition}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Thermometer className="w-4 h-4 text-red-500" />
                      <span>{day.temperature}°F</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-bold mb-2">Farming Recommendations:</h3>
                <ul className="text-sm space-y-1">
                  {weather.condition === "rainy" && (
                    <li className="flex items-start gap-2">
                      <CheckCircle className="text-green-500 mt-0.5 w-4 h-4 flex-shrink-0" />
                      <span>Good day for planting</span>
                    </li>
                  )}
                  {weather.condition === "sunny" && (
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="text-yellow-500 mt-0.5 w-4 h-4 flex-shrink-0" />
                      <span>Water crops more frequently</span>
                    </li>
                  )}
                  {weather.condition === "stormy" && (
                    <li className="flex items-start gap-2">
                      <XCircle className="text-red-500 mt-0.5 w-4 h-4 flex-shrink-0" />
                      <span>Protect crops from damage</span>
                    </li>
                  )}
                  {season === "spring" && (
                    <li className="flex items-start gap-2">
                      <CheckCircle className="text-green-500 mt-0.5 w-4 h-4 flex-shrink-0" />
                      <span>Optimal planting season</span>
                    </li>
                  )}
                  {season === "summer" && (
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="text-yellow-500 mt-0.5 w-4 h-4 flex-shrink-0" />
                      <span>Increased water needs</span>
                    </li>
                  )}
                </ul>
              </div>
            </Card.Body>
          </Card>

          {/* Game Log */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Game Log</CardTitle>
            </CardHeader>
            <Card.Body>
              <div className="h-64 overflow-y-auto pr-2">
                {gameLog.length > 0 ? (
                  <ul className="space-y-2">
                    {gameLog.map((log, index) => (
                      <li key={index} className="text-sm p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">Day {dayCount}:</span> {log}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    No activity yet
                  </div>
                )}
              </div>
              
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Current Day:</span>
                  <span className="font-bold">Day {dayCount}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="font-medium">Season:</span>
                  <span className={`font-bold capitalize ${getSeasonColor()}`}>{season}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* Game Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>How to Play</CardTitle>
          </CardHeader>
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" /> 1. Plant Crops
                </h3>
                <p className="text-sm">Select a seed type and click on an empty plot to plant.</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
                  <Droplets className="w-5 h-5" /> 2. Water Crops
                </h3>
                <p className="text-sm">Keep crops hydrated to prevent wilting. Rain helps!</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-lg">
                <h3 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                  <Sun className="w-5 h-5" /> 3. Fertilize
                </h3>
                <p className="text-sm">Use fertilizer to boost growth and health.</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h3 className="font-bold text-purple-800 mb-2 flex items-center gap-2">
                  <Calendar className="w-5 h-5" /> 4. Harvest
                </h3>
                <p className="text-sm">Harvest when crops are ready to gain resources.</p>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-bold mb-2">Weather Effects:</h3>
              <ul className="text-sm grid grid-cols-1 md:grid-cols-2 gap-2">
                <li className="flex items-center gap-2">
                  <Sun className="text-yellow-500" />
                  <span>Sunny: Crops grow faster but soil dries out</span>
                </li>
                <li className="flex items-center gap-2">
                  <CloudRain className="text-blue-500" />
                  <span>Rainy: Soil moisture increases naturally</span>
                </li>
                <li className="flex items-center gap-2">
                  <Wind className="text-gray-500" />
                  <span>Windy: Growth may slow down</span>
                </li>
                <li className="flex items-center gap-2">
                  <AlertTriangle className="text-red-500" />
                  <span>Stormy: Crops may be damaged</span>
                </li>
              </ul>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default NASAWeatherFarmGame;