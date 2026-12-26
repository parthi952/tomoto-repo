import { useEffect, useState } from "react";
import { Button } from "../components/Button.jsx";
import { Card } from "../components/Card.jsx";
import { Input } from "../components/Input.jsx";
import { updateProfile } from "../redux/apis/authApi.js";
import { store, useStore } from "../redux/store.js";

export function Profile() {
  const role = useStore((s) => s.role);
  const profile = useStore((s) => s.profile);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [locating, setLocating] = useState(false);
  const [msg, setMsg] = useState("");

  function handleLiveLocation() {
    if (!navigator.geolocation) {
      setMsg("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setMsg("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          setAddress(data.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } catch {
          setAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setMsg(err.message || "Unable to fetch location.");
        setLocating(false);
      }
    );
  }

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
      setCuisineType(profile.cuisine_type || "");
      setVehicleType(profile.vehicle_type || "");
      setImageUrl(profile.profile_image_url || profile.logo_url || "");
    }
  }, [profile]);

  async function handleSave(e) {
    e.preventDefault();
    setMsg("");
    const payload = { name };
    if (role !== "admin") payload.phone = phone;
    if (role === "customer" || role === "restaurant") payload.address = address;
    if (role === "restaurant") {
      payload.cuisine_type = cuisineType;
      if (imageUrl) payload.logo_url = imageUrl;
    }
    if (role === "rider") {
      payload.vehicle_type = vehicleType;
      if (imageUrl) payload.profile_image_url = imageUrl;
    }
    if (role === "customer" && imageUrl) {
      payload.profile_image_url = imageUrl;
    }

    try {
      await store.dispatch(updateProfile(payload));
      setMsg("Profile updated.");
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card title="Edit Profile" subtitle={`Signed in as ${role} (${profile?.email || ""})`}>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />

          {role !== "admin" && (
            <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          )}

          {(role === "customer" || role === "restaurant") && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-600">Address</span>
                <button
                  type="button"
                  onClick={handleLiveLocation}
                  disabled={locating}
                  className="text-xs font-semibold text-[#A40507] hover:underline cursor-pointer disabled:opacity-50"
                >
                  {locating ? "Fetching..." : "Use Live Location"}
                </button>
              </div>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          )}

          {role === "restaurant" && (
            <Input
              label="Cuisine Type"
              value={cuisineType}
              onChange={(e) => setCuisineType(e.target.value)}
            />
          )}

          {role === "rider" && (
            <Input
              label="Vehicle Type"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
            />
          )}

          {role !== "admin" && (
            <div className="flex flex-col gap-2">
              <Input
                label={role === "restaurant" ? "Logo URL" : "Profile Image URL"}
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Avatar preview"
                  className="h-14 w-14 rounded-full border border-[#E5E2DF] object-cover"
                />
              )}
            </div>
          )}

          <div className="flex items-center gap-3">
            <Button type="submit">Save Changes</Button>
            {msg && <span className="text-xs font-medium text-[#1D7A46]">{msg}</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
