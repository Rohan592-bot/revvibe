# Drop Open Datasets Here (`data/raw/`)

Drop any `.csv` or `.json` dataset from **Kaggle**, **GitHub**, **Hugging Face**, or **official OEM spec exports** into this folder and run:

```bash
npm run sync        # merges raw files + Wikidata + NHTSA + API Ninjas (if key set)
npm run sync:local  # merges only local raw files (offline-safe)
```

### Supported column / field names (auto-detected)
- `model` / `bike_name` / `name` / `vehicle_name` *(required)*
- `brand` / `make` / `manufacturer` / `company`
- `type` / `category` / `body_type` (`bike` or `scooter`)
- `fuel` / `fuelType` / `fuel_type` (`petrol` or `electric`)
- `price` / `ex_showroom_price` / `selling_price` (INR)
- `range` / `mileage` / `kmpl` / `claimed_range`
- `engine` / `displacement` / `cc` / `battery`
- `power`, `torque`, `top_speed`, `weight`, `seat_height`
- `launchYear` / `year`, `discontinuedYear` / `end_year`, `status`
- `image` / `image_url`

Duplicate models are automatically normalized, fuzzy-matched, and **newer specs replace older entries** (preserving curated local images, memes, and `priceHistory`).
