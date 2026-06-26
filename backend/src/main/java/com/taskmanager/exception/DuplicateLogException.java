package com.taskmanager.exception;

public class DuplicateLogException extends RuntimeException {
    public DuplicateLogException(String message) {
        super(message);
    }
}
