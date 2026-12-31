"use client";

import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "../ui/button";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signUp } from "@/lib/auth.queries";
import { getProfile } from "@/lib/user.queries";
import { setCredentials } from "@/store/slices/authSlice";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";
import { Eye, EyeOff } from "lucide-react";

const SignUpSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be at most 20 characters"),
    email: z.string().email("please enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(32, "Password must be at most 32 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const defaultValues = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export const SignUpForm = () => {
  // router
  const router = useRouter();

  // dispatch from store
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // top Error
  const [topError, setTopError] = useState(null);

  // password
  const [passwordShow, setPasswordShow] = useState({
    password: false,
    confirmPassword: false,
  });

  //  form handling
  const { register, handleSubmit, formState, control, reset } = useForm({
    resolver: zodResolver(SignUpSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // signup mutation
  const { mutate, isPending } = useMutation({
    mutationKey: ["signup"],
    mutationFn: signUp,

    onSuccess: async (data) => {
      toast.success("Account created successfully", {
        id: "signup",
        duration: 5000,
        position: "top-center",
      });

      dispatch(
        setCredentials({
          accessToken: data.data.accessToken,
          isAuthenticated: true,
        }),
      );

      await queryClient.fetchQuery({
        queryKey: ["user"],
        queryFn: getProfile,
        staleTime: 1000 * 60 * 5,
      });

      reset();
      router.replace("/profile");
    },

    onError: (data) => {
      setTopError(
        data?.response?.data?.message ||
          "Sign up failed. Please try again.",
      );
    },
  });

  //   form onSubmit handler
  const onSubmit = (data) => {
    setTopError(null);
    mutate(data);
  };

  return (
    <>
      <motion.section className="absolute inset-0 flex px-4 py-4 bg-transparent! ">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-white" />
          <div className="absolute -top-32 -left-40 h-[1500px] w-[500px] rounded-full bg-sky-300/50 blur-[140px]" />
          <div className="absolute -top-28 right-0 h-[1450px] w-[450px] rounded-full bg-indigo-400/40 blur-[140px]" />
          <div className="absolute top-24 left-1/2 h-[1280px] w-[280px] -translate-x-1/2 rounded-full bg-pink-200/40 blur-[120px]" />
          <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-white via-white/90 to-transparent" />
        </div>

        <Card
          className={`max-w-120 w-full m-auto h-max bg-white/80! px-4 backdrop-blur-xl! shadow-lg! border-white/30! ring-0 `}
        >
          <CardHeader>
            <CardTitle
              align={"center"}
              className={`lg:text-2xl md:texl-xl text-lg`}
            >
              Create an account
            </CardTitle>

            <CardDescription align={"center"}>
              Welcome to our platform. Please sign up to continue.
            </CardDescription>

            {!isPending && topError && (
              <p className="text-red-500 text-center text-[16px] lowercase">
                {topError}
              </p>
            )}
          </CardHeader>

          <CardContent>
            <form id="login-form" onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup className="md:gap-5 gap-3">
                <Controller
                  name="username"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="login-form-username">
                        Username
                      </FieldLabel>

                      <Input
                        {...field}
                        id="login-form-username"
                        type={"text"}
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your username"
                        autoComplete="off"
                        autoCapitalize="off"
                        className="h-12 md:text-sm text-xsm!  bg-neutral-50"
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="login-form-email">
                        Email
                      </FieldLabel>

                      <Input
                        {...field}
                        id="login-form-email"
                        type={"text"}
                        aria-invalid={fieldState.invalid}
                        placeholder="you@example.com"
                        autoComplete="off"
                        autoCapitalize="off"
                        className="h-12 md:text-sm text-xsm bg-neutral-50"
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="password"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="login-form-password">
                        Password
                      </FieldLabel>

                      <InputGroup className={"overflow-hidden h-auto"}>
                        <InputGroupInput
                          {...field}
                          id="login-form-password"
                          aria-invalid={fieldState.invalid}
                          placeholder="Enter your password"
                          type={
                            passwordShow.password
                              ? "text"
                              : "password"
                          }
                          autoComplete="off"
                          autoCapitalize="off"
                          className="h-12 md:text-sm text-xsm bg-neutral-50"
                        />

                        <InputGroupButton
                          align="inline-end"
                          className={"mr-2 text-neutral-600!"}
                          onClick={() =>
                            setPasswordShow((prev) => ({
                              ...prev,
                              password: !prev.password,
                            }))
                          }
                        >
                          {passwordShow.password ? (
                            <Eye className="size-5!" />
                          ) : (
                            <EyeOff className="size-5!" />
                          )}
                        </InputGroupButton>
                      </InputGroup>

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="confirmPassword"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="login-form-confirmPassword">
                        Confirm Password
                      </FieldLabel>

                      <InputGroup className={"overflow-hidden h-auto"}>
                        <InputGroupInput
                          {...field}
                          id="login-form-confirmPassword"
                          aria-invalid={fieldState.invalid}
                          placeholder="Confirm your password"
                          type={
                            passwordShow.confirmPassword
                              ? "text"
                              : "password"
                          }
                          autoComplete="off"
                          autoCapitalize="off"
                          className="h-12 md:text-sm text-xsm bg-neutral-50"
                        />

                        <InputGroupButton
                          align="inline-end"
                          className={"mr-2 text-neutral-600!"}
                          onClick={() =>
                            setPasswordShow((prev) => ({
                              ...prev,
                              confirmPassword: !prev.confirmPassword,
                            }))
                          }
                        >
                          {passwordShow.confirmPassword ? (
                            <Eye className="size-5!" />
                          ) : (
                            <EyeOff className="size-5!" />
                          )}
                        </InputGroupButton>
                      </InputGroup>

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Field>
                  <Button
                    type="submit"
                    className={`w-full h-12 cursor-pointer`}
                    form="login-form"
                    disabled={isPending}
                  >
                    Create Account
                  </Button>

                  <p className="text-muted-foreground text-center mt-1">
                    Already have an account?{"  "}
                    <Link
                      href={"/login"}
                      className="underline text-primary"
                    >
                      Login
                    </Link>
                  </p>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </motion.section>
    </>
  );
};