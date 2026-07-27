
interface MojangProfile {
    id:string;
    name:string;
}


interface MinecraftTexture {
    skinUrl:string;
    uuid:string;
    username:string;
}



function formatUUID(uuid:string){

    return uuid.replace(
        /^(.{8})(.{4})(.{4})(.{4})(.{12})$/,
        "$1-$2-$3-$4-$5"
    );

}



export async function getMinecraftProfile(
    username:string
):Promise<MinecraftTexture | null>{


    // 1. username -> uuid

    const profileResponse =
        await fetch(
            `https://api.mojang.com/users/profiles/minecraft/${username}`
        );


    if(!profileResponse.ok){

        return null;

    }


    const profile:
        MojangProfile =
        await profileResponse.json();



    const uuid =
        formatUUID(profile.id);



    // 2. uuid -> texture


    const textureResponse =
        await fetch(
            `https://sessionserver.mojang.com/session/minecraft/profile/${profile.id}`
        );


    if(!textureResponse.ok){

        return null;

    }



    const textureData =
        await textureResponse.json();



    const textureProperty =
        textureData.properties.find(
            (item:any)=>
                item.name==="textures"
        );


    if(!textureProperty){

        return null;

    }



    const decoded =
        JSON.parse(
            Buffer.from(
                textureProperty.value,
                "base64"
            ).toString()
        );



    const skinUrl =
        decoded.textures?.SKIN?.url;



    if(!skinUrl){

        return null;

    }



    return {
        uuid,
        username:profile.name,
        skinUrl
    };

}