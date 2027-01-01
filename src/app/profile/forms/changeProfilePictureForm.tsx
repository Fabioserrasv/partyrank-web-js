"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { changeProfilePictureSchema } from "./validations/profileValidations";
import toast from "react-hot-toast";
import { handleChangeProfilePictureForm } from "@/handlers/user.handlers";
import { Button } from "@/components/button/Button";
import { FileInput } from "@/components/file-input";
import { LoadingComponent } from "@/components/loading-component";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ProfilePicture } from "@/components/profile-picture";
import { emitProfilePictureRefresh } from "@/components/profile-picture/signal";

export default function ChangeProfilePictureForm({ user }: { user: User }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ChangeProfilePictureSchema>({
    resolver: zodResolver(changeProfilePictureSchema),
  });
  const { data: session, update } = useSession();
  const router = useRouter();
  const [currentImageUrl, setCurrentImageUrl] = useState<string>(
    user.imageUrl || "",
  );

  const [selected, setSelected] = useState<{ name: string; previewUrl: string } | null>(null);

  function selectFile(file?: File) {
    if (selected) URL.revokeObjectURL(selected.previewUrl);
    setSelected(file ? { name: file.name, previewUrl: URL.createObjectURL(file) } : null);
  }

  async function onSubmitChangeProfilePicture(
    data: ChangeProfilePictureSchema,
  ) {
    const formData = new FormData();

    formData.append("image", data.profileImage[0]);

    try {
      const newImageUrl = await handleChangeProfilePictureForm(formData);

      if (newImageUrl) {
        toast.success("Profile picture saved successfully!");

        // Update local state immediately
        setCurrentImageUrl(newImageUrl);
        emitProfilePictureRefresh(user.id);
        selectFile();
        reset();

        // Update session
        await update({
          ...session,
          user: {
            ...session?.user,
            imageUrl: newImageUrl,
          },
        });

        router.refresh();
      }
    } catch (error) {
      toast.error("Something went wrong!");
    }
  }

  return (
    <>
      <div className="profilePicture">
        {selected ? (
          <Image src={selected.previewUrl} width={160} height={160} alt="New profile picture preview" />
        ) : (
          <ProfilePicture userId={user.id} imageUrl={currentImageUrl} width={160} height={160} />
        )}
        <span>{user.username}</span>
      </div>
      <form onSubmit={handleSubmit(onSubmitChangeProfilePicture)} className="formImage">
        {isSubmitting && <LoadingComponent />}
        <FileInput
          displayName="Choose a new picture"
          hint="JPG or PNG, up to 5MB"
          accept=".jpg,.jpeg,.png"
          fileName={selected?.name}
          {...register("profileImage", {
            onChange: (e) => selectFile(e.target.files?.[0]),
          })}
          errorMessage={errors.profileImage?.message}
        />
        <Button name="Save picture" type="submit" disabled={!selected || isSubmitting} />
      </form>
    </>
  );
}
