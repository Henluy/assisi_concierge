import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import places from "../data/places.json";
// Dynamic import to ensure process.env is populated before the lib is loaded
const main = async () => {
  // Import helper dynamically
  const { storeKnowledge } = await import("../lib/embeddings");

  console.log("🌱 Starting Knowledge Seeding...");

  // Warning: ensure SUPABASE_URL/KEY are loaded
  if (!process.env.SUPABASE_URL) {
    console.error("❌ Missing SUPABASE_URL");
    return;
  }

  let count = 0;

  // 1. Seed Places
  const { default: placesExtended } =
    await import("../data/places_extended.json");
  const allPlaces = [...places, ...placesExtended];

  for (const place of allPlaces) {
    // Create a rich text chunk description
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = place as any;
    const content = `${p.type?.toUpperCase()}: ${p.name}. ${p.description} 
        ${p.address ? `Adresse: ${p.address}.` : ""} 
        ${p.rating ? `Note: ${p.rating}/5.` : ""} 
        ${p.secret_details ? `Détails secrets: ${p.secret_details.join(", ")}` : ""}
        ${p.secret_local ? `Conseil local: ${p.secret_local}` : ""}`;

    console.log(`Processing Place: ${p.name}...`);

    await storeKnowledge(content, {
      id: p.id,
      name: p.name,
      type: p.type,
      coords: p.coords,
    });
    count++;
  }

  // 2. Seed Events (New)
  try {
    const events = (await import("../data/events.json")).default;
    for (const event of events) {
      const content = `ÉVÉNEMENT: ${event.name}. Type: ${event.type}. Description: ${event.description} 
            Dates: du ${event.start_date} au ${event.end_date}. 
            Lieu: ${event.location}.`;

      console.log(`Processing Event: ${event.name}...`);

      await storeKnowledge(content, {
        id: event.id,
        name: event.name,
        type: "event",
        start_date: event.start_date,
        end_date: event.end_date,
        coords: event.coords,
      });
      count++;
    }
  } catch {
    console.warn("⚠️ No events.json found or error loading it.");
  }

  // 3. Seed Gastronomy (New)
  try {
    const gastronomy = (await import("../data/gastronomy.json")).default;
    for (const dish of gastronomy) {
      const content = `PLAT TYPIQUE: ${dish.name}. Type: ${dish.type}. Description: ${dish.description} 
            Authenticité: ${dish.authenticity}.`;

      console.log(`Processing Dish: ${dish.name}...`);

      await storeKnowledge(content, {
        id: dish.id,
        name: dish.name,
        type: "gastronomy",
        sources: dish.sources,
      });
      count++;
    }
  } catch {
    console.warn("⚠️ No gastronomy.json found or error loading it.");
  }

  // 4. Seed Logistics (Parking & ZTL)
  try {
    const logistics = (await import("../data/logistics.json")).default;
    for (const item of logistics) {
      const content = `${item.type?.toUpperCase()}: ${item.name}. ${item.description} 
            Informazioni pratiche: ${item.practical_info}.`;

      console.log(`Processing Logistics: ${item.name}...`);

      await storeKnowledge(content, {
        id: item.id,
        name: item.name,
        type: "logistics",
        coords: item.coords,
      });
      count++;
    }
  } catch {
    console.warn("⚠️ No logistics.json found or error loading it.");
  }

  // 5. Seed 2026 Events (Comprehensive Centenary Dataset)
  try {
    const events2026 = (await import("../data/events_2026.json")).default;
    for (const event of events2026) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const e = event as any;
      const content = `EVENTO 2026: ${e.name}. Tipo: ${e.type}. 
            Descrizione: ${e.description}
            Date: dal ${e.start_date} al ${e.end_date}. 
            Luogo: ${e.location}.
            ${e.guide_tip ? `Consiglio: ${e.guide_tip}` : ""}
            ${e.importanza ? `Importanza: ${e.importanza}` : ""}
            ${e.info_url ? `Info: ${e.info_url}` : ""}`;

      console.log(`Processing 2026 Event: ${e.name}...`);

      await storeKnowledge(content, {
        id: e.id,
        name: e.name,
        type: "event_2026",
        category: e.type,
        start_date: e.start_date,
        end_date: e.end_date,
        coords: e.coords,
        importance: e.importanza,
      });
      count++;
    }
    console.log(`✅ Seeded ${events2026.length} events from 2026 dataset.`);
  } catch (err) {
    console.warn("⚠️ No events_2026.json found or error loading it:", err);
  }

  // 6. Seed 2026 Locations (Comprehensive Dataset)
  try {
    const locations2026 = (await import("../data/locations_2026.json")).default;
    for (const loc of locations2026) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const l = loc as any;
      const content = `LIEU FRANCESCANO: ${l.name}. Type: ${l.type}.
            Description: ${l.description}
            Adresse: ${l.address || "Non spécifié"}.
            ${l.opening_hours ? `Horaires: ${l.opening_hours}` : ""}
            ${l.accessibility ? `Accessibilité: ${l.accessibility}` : ""}
            ${l.website ? `Site web: ${l.website}` : ""}
            Importance: ${l.importance || "Non classé"}.`;

      console.log(`Processing 2026 Location: ${l.name}...`);

      await storeKnowledge(content, {
        id: l.id,
        name: l.name,
        type: "location_2026",
        category: l.type,
        coords: l.coords,
        importance: l.importance,
      });
      count++;
    }
    console.log(
      `✅ Seeded ${locations2026.length} locations from 2026 dataset.`,
    );
  } catch (err) {
    console.warn("⚠️ No locations_2026.json found or error loading it:", err);
  }

  // 7. Seed Transport Data (Buses, Trains, Taxis, NCC, Contacts)
  try {
    const transport = (await import("../data/transport_2026.json")).default;
    for (const item of transport) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = item as any;
      const content = `TRANSPORT ASSISI: ${t.name}. Type: ${t.type}.
            ${t.description}
            ${t.orari ? `Horaires: ${t.orari}` : ""}
            ${t.biglietto ? `Tarif: ${t.biglietto}` : ""}
            ${t.tariffe ? `Tarifs: ${t.tariffe}` : ""}
            ${t.guide_tip ? `Conseil: ${t.guide_tip}` : ""}
            ${t.accessibilita ? `Accessibilité: ${t.accessibilita}` : ""}`;

      console.log(`Processing Transport: ${t.name}...`);

      await storeKnowledge(content, {
        id: t.id,
        name: t.name,
        type: "transport",
        category: t.type,
        coords: t.coords,
      });
      count++;
    }
    console.log(`✅ Seeded ${transport.length} transport items.`);
  } catch (err) {
    console.warn("⚠️ No transport_2026.json found or error loading it:", err);
  }

  // 8. Seed Worship Places (Churches, Basilicas, Mass Schedules)
  try {
    const worshipPlaces = (await import("../data/worship_places.json")).default;
    for (const item of worshipPlaces) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = item as any;
      const content = `LIEU DE CULTE ASSISI: ${w.name}. Type: ${w.type}.
            ${w.description || ""}
            ${w.localita ? `Localité: ${w.localita}` : "Lieu: Assisi"}
            ${w.indirizzo ? `Adresse: ${w.indirizzo}` : ""}
            ${w.apertura ? `Heures d'ouverture: ${w.apertura}` : ""}
            ${w.messe ? `MESSES: Feriali: ${w.messe.feriali || "N/A"}, Festive: ${w.messe.festive || w.messe.domenicali || "N/A"}` : ""}
            ${w.confessioni ? `Confessions: ${typeof w.confessioni === "string" ? w.confessioni : JSON.stringify(w.confessioni)}` : ""}
            ${w.distanza_assisi ? `Distance d'Assisi: ${w.distanza_assisi}` : ""}
            ${w.accessibilita ? `Accessibilité: ${w.accessibilita}` : ""}
            ${w.contatti?.telefono ? `Téléphone: ${Array.isArray(w.contatti.telefono) ? w.contatti.telefono.join(", ") : w.contatti.telefono}` : ""}
            ${w.contatti?.website ? `Site: ${w.contatti.website}` : ""}`;

      console.log(`Processing Worship: ${w.name}...`);

      await storeKnowledge(content, {
        id: w.id,
        name: w.name,
        type: "worship_place",
        category: w.type,
        coords: w.coords,
        localita: w.localita,
      });
      count++;
    }
    console.log(`✅ Seeded ${worshipPlaces.length} worship places.`);
  } catch (err) {
    console.warn("⚠️ No worship_places.json found or error loading it:", err);
  }

  // 9. Seed Hospitality & Commerce (Restaurants, Hotels, Shops)
  try {
    const hospitality = (await import("../data/hospitality_commerce.json"))
      .default;
    for (const item of hospitality) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const h = item as any;
      const content = `HOSPITALITY ASSISI: ${h.name}. Type: ${h.type}.
            ${h.description || ""}
            ${h.localita ? `Localité: ${h.localita}` : ""}
            ${h.indirizzo ? `Adresse: ${h.indirizzo}` : ""}
            ${h.fascia_prezzo ? `Prix: ${h.fascia_prezzo}` : ""}
            ${h.specialita ? `Spécialités: ${h.specialita.join(", ")}` : ""}
            ${h.servizi ? `Services: ${Array.isArray(h.servizi) ? h.servizi.join(", ") : h.servizi}` : ""}
            ${h.distanza_assisi ? `Distance d'Assisi: ${h.distanza_assisi}` : ""}
            ${h.website ? `Site: ${h.website}` : ""}`;

      console.log(`Processing Hospitality: ${h.name}...`);

      await storeKnowledge(content, {
        id: h.id,
        name: h.name,
        type: "hospitality",
        category: h.type,
        localita: h.localita,
      });
      count++;
    }
    console.log(`✅ Seeded ${hospitality.length} hospitality items.`);
  } catch (err) {
    console.warn(
      "⚠️ No hospitality_commerce.json found or error loading it:",
      err,
    );
  }

  console.log(`✅ Seeding complete! Processed ${count} items.`);
};

main();
