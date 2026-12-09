package com.perifiriatech.periferiatech.config;

import com.perifiriatech.periferiatech.dto.ErrorResponseDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.security.access.AccessDeniedException;

import javax.naming.AuthenticationException;
import java.util.ArrayList;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> handleExceptions(MethodArgumentNotValidException exception) {
        List<String> errors = new ArrayList<>();

        for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
            errors.add(fieldError.getDefaultMessage());
        }
        ErrorResponseDTO errorResponseDTO = new ErrorResponseDTO(
                "Error de validacion",
                HttpStatus.BAD_REQUEST.value(),
                errors);
        return ResponseEntity.badRequest().body(errorResponseDTO);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponseDTO> handleAccessDenied(Exception exception) {
        ErrorResponseDTO errorResponseDTO = new ErrorResponseDTO(
                "No tienes lo persmiso para esta tarea",
                HttpStatus.FORBIDDEN.value(),
                List.of(exception.getMessage())
        );
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponseDTO);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponseDTO> handleAuthenticationException(AuthenticationException exception) {
        ErrorResponseDTO errorResponseDTO = new ErrorResponseDTO(
                "error de autenticacion",
                HttpStatus.UNAUTHORIZED.value(),
                List.of(exception.getMessage())
        );
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponseDTO);
    }

}
