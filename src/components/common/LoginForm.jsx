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
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "@/lib/auth.queries";
import { getProfile } from "@/lib/user.queries";
import { toast } from "sonner";
import { setCredentials } from "@/store/slices/authSlice";
import { motion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";

const loginSchema = z.object({
  email: z.string().email("please enter a valid email"),
  password: z.string().min(1, "please enter a password"),
});

const defaultValues = {
  email: "",
  password: "",
};

export const LoginForm = () => {
  // router
  const router = useRouter();

  // dispatch from store
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // top Error
  const [topError, setTopError] = useState(null);

  // password hide and show
  const [passwordShow, setPasswordShow] = useState(false);

  //  form handling
  const { register, handleSubmit, formState, control, reset } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // signup mutation
  const { mutate, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: login,

    onSuccess: async (data) => {
      toast.success("Logged in successfully", {
        id: "login",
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
      router.replace("/");
    },

    onError: (data) => {
      setTopError(
        data?.response?.data?.message || "Login failed. Please try again.",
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
      <motion.section className="flex px-4 py-4 bg-transparent! absolute inset-0">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-white" />
          <div className="absolute -top-32 -left-40 h-[1500px] w-[500px] rounded-full bg-sky-300/50 blur-[140px]" />
          <div className="absolute -top-28 right-0 h-[1450px] w-[450px] rounded-full bg-indigo-400/40 blur-[140px]" />
          <div className="absolute top-24 left-1/2 h-[1280px] w-[280px] -translate-x-1/2 rounded-full bg-pink-200/40 blur-[120px]" />
          <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-white via-white/90 to-transparent" />
        </div>

        <Card
          className={`max-w-100 w-full m-auto h-max bg-white/80! px-4 backdrop-blur-xl! shadow-lg! border-white/30! ring-0 `}
        >
          <CardHeader>
            <CardTitle
              align={"center"}
              className={`lg:text-2xl md:texl-xl text-lg`}
            >
              Login to your account
            </CardTitle>

            <CardDescription align={"center"}>
              Enter your email below to login to your account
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
                        placeholder="Enter your email"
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
                          type={passwordShow ? "text" : "password"}
                          autoComplete="off"
                          autoCapitalize="off"
                          className="h-12 md:text-sm text-xsm bg-neutral-50 pr-10"
                        />

                        <InputGroupButton
                          align="inline-end"
                          className={"mr-2 text-neutral-600!"}
                          onClick={() =>
                            setPasswordShow((prev) => !prev)
                          }
                        >
                          {passwordShow ? (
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
                    Login
                  </Button>

                  <p className="text-muted-foreground text-center mt-1">
                    Don`t have any account?{"  "}
                    <Link
                      href={"/signup"}
                      className="underline text-primary"
                    >
                      Create Account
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