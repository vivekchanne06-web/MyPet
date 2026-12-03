import axios from "axios";

export const recommendPets = async (payload: object) => {
    const res = await axios.post(
        "http://localhost:3000/api/pets/recommend",
        payload
    );

    return res.data;
};

export const getAllPets = async () => {
    const res = await axios.get(
        "http://localhost:3000/api/pets"
    );

    return res.data;
};