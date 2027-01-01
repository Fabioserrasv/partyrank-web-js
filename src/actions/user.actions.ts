import { UserRequest } from "@/app/api/user/request";
import { getSessionUser, requireSelfOrAdmin } from "@/lib/permissions";
import { normalizeUsername } from "@/lib/utils";
import { PROFILE_PICTURE_PERMITED_EXTENSIONS } from "@/repositories/user.repository";
import { UserService } from "@/services/user.service";
import { writeFile } from "fs/promises";

export async function createUser(user: UserPostData) {
  try {
    const validateUser = new UserRequest();
    const userService = new UserService();
    // Validating the user (must improve, searching for libraries)
    if (!validateUser.rules(user)) {
      throw new Error("Invalid data");
    }

    const newUser = await userService.create(user);
    return newUser;
  } catch (error) {
    throw error;
  }
}

export async function getUser(id: number) {
  const userService = new UserService();

  try {
    const viewer = await getSessionUser();
    const user = await userService.getUser(id);

    // Os convites mostram o nome de sets privados, então só a própria pessoa os vê
    if (viewer.id !== id && !viewer.admin) return { ...user, invites: [] };

    return user;
  } catch (error) {
    throw error;
  }
}

export async function getUserByUsername(username: string) {
  const userService = new UserService();

  try {
    const user = await userService.getUserByUsername(username);
    return user;
  } catch (error) {
    throw error;
  }
}

export async function getAllUsers(
  filters: FiltersQueryUser,
): Promise<ResultUsers> {
  const userService = new UserService();

  try {
    const users = await userService.getAllUsers(filters);
    const count = await userService.getAllUsers(filters, true);

    return { users: users as User[], count: count as number };
  } catch (error) {
    throw error;
  }
}

export async function getUsersRanking(): Promise<UserRanking[]> {
  return await new UserService().getRanking();
}

export async function updateUserInfo(data: UserUpdateData, id: number) {
  const userService = new UserService();
  const validateUser = new UserRequest();

  // Validating the user (must improve, searching for libraries)
  if (!validateUser.rulesUpdate(data)) {
    throw new Error("Invalid data");
  }

  try {
    await requireSelfOrAdmin(id);

    const newUser = await userService.update(
      {
        username: data.username,
        animeList: data.animeList,
      },
      id,
    );

    return newUser;
  } catch (error) {
    throw error;
  }
}

export async function updateUserPassword(
  { oldPass, newPass }: ChangePasswordType,
  id: number,
) {
  const userService = new UserService();

  try {
    await requireSelfOrAdmin(id);

    const response = await userService.updatePassword(
      {
        oldPass,
        newPass,
      },
      id,
    );

    return response;
  } catch (error) {
    throw error;
  }
}

export async function updateUserPicture(file: File) {
  try {
    const user = await getSessionUser();
    const userService = new UserService();

    if (!file) {
      throw new Error("File not Found");
    }

    const extension = String(file.name.split(".").pop()).toLowerCase();

    if (!PROFILE_PICTURE_PERMITED_EXTENSIONS.includes(extension)) {
      throw new Error("File extension not supported.");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileName =
      normalizeUsername(user.username) + "." + extension;
    const path = `/public/user_images/${fileName}`;
    const pathDb = `/user_images/${fileName}`;
    await writeFile("." + path, buffer);

    await userService.updateProfilePicture(pathDb, user.id);

    return pathDb;
  } catch (error) {
    throw error;
  }
}

export async function deleteUser(id: number) {
  try {
    const userService = new UserService();
    await requireSelfOrAdmin(id);
    await userService.removeUser(id);
    return true;
  } catch (error) {
    throw error;
  }
}
